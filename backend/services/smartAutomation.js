import { Vehicle, Driver, Reservation, Invoice, Payment, VehicleMaintenance } from '../models/index.js';
import { withDisplayStatus } from './vehicleStatus.js';
import { round2 } from './billing.js';
import { createNotification, notifyUsersByRoles } from './notifications.js';
import { runPaymentDeadlineReminders } from './paymentReminders.js';

const todayStr = () => new Date().toISOString().slice(0, 10);
const addDaysStr = (base, days) => { const d = new Date(`${base}T00:00:00`); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
const daysUntil = (dateStr) => dateStr ? Math.ceil((new Date(`${String(dateStr).slice(0, 10)}T00:00:00`) - new Date(`${todayStr()}T00:00:00`)) / 86400000) : null;

async function existsSimilar(userId, type, key, withinHours = 24) {
  const since = new Date(Date.now() - withinHours * 3600 * 1000).toISOString();
  // simple dedupe: same user/type and meta.key recent
  const rows = await (await import('../models/index.js')).Notification.find({ user_id: Number(userId), type, created_at: { $gte: since } }, { meta: 1 }).lean();
  return rows.some((n) => n?.meta?.key === key);
}

export async function runSmartReminders({ actorUserId = null } = {}) {
  const today = todayStr();
  const in30 = addDaysStr(today, 30);
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  const [vehicles, drivers, reservations, invoices, payments, maintenance] = await Promise.all([
    Vehicle.find().lean(),
    Driver.find().lean(),
    Reservation.find().lean(),
    Invoice.find({ status: { $ne: 'cancelled' } }).lean(),
    Payment.find().lean(),
    VehicleMaintenance.find().lean(),
  ]);

  let created = 0;
  const pushStaff = async (payload, key) => {
    // notify staff/admin-manager; dedupe per role broadcast by using a synthetic key in meta
    const { User, Role } = await import('../models/index.js');
    const staffRoles = await Role.find({ name: { $in: ['admin', 'manager'] } }, { id: 1 }).lean();
    const staff = await User.find({ role_id: { $in: staffRoles.map((r) => r.id) }, active: 1 }, { id: 1 }).lean();
    for (const u of staff) {
      if (await existsSimilar(u.id, payload.type, key, 24)) continue;
      await createNotification({ user_id: u.id, ...payload, meta: { ...(payload.meta || {}), key } });
      created++;
    }
  };

  // 1) Document/permit expiries
  for (const v of vehicles) {
    for (const [field, label] of [['insurance_expiry', 'Assurance'], ['technical_inspection_expiry', 'Contrôle technique']]) {
      const d = daysUntil(v[field]);
      if (d == null) continue;
      if (d < 0) await pushStaff({ type: 'alert', title: `${label} expiré`, message: `${label} expiré pour ${v.brand} ${v.model} (${v.registration}) depuis ${Math.abs(d)} j.`, link: '/vehicles' }, `veh:${v.id}:${field}:expired`);
      else if (d <= 7) await pushStaff({ type: 'warning', title: `${label} à échéance`, message: `${label} pour ${v.brand} ${v.model} (${v.registration}) expire dans ${d} j.`, link: '/vehicles' }, `veh:${v.id}:${field}:soon7`);
    }
  }
  for (const d of drivers) {
    const dl = daysUntil(d.license_expiry);
    if (dl != null && dl < 0) await pushStaff({ type: 'alert', title: 'Permis expiré', message: `Permis expiré pour ${d.first_name} ${d.last_name} depuis ${Math.abs(dl)} j.`, link: '/drivers' }, `drv:${d.id}:lic:expired`);
    else if (dl != null && dl <= 30) await pushStaff({ type: 'warning', title: 'Permis à échéance', message: `Permis de ${d.first_name} ${d.last_name} expire dans ${dl} j.`, link: '/drivers' }, `drv:${d.id}:lic:soon`);
  }

  // 2) Upcoming reservations (next 24h) - notify requester and staff
  const soonStart = new Date(Date.now() + 24 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19);
  const upcoming = reservations.filter((r) => r.status === 'validated' && r.start_at >= now && r.start_at <= soonStart);
  for (const r of upcoming) {
    const key = `res:${r.id}:upcoming24`;
    if (!(await existsSimilar(r.user_id, 'reminder', key, 24))) {
      await createNotification({ user_id: r.user_id, type: 'reminder', title: 'Réservation imminente', message: `Votre réservation #${r.id} démarre le ${String(r.start_at).slice(0, 16)} (${r.destination || '—'}).`, link: '/reservations', meta: { key, reservation_id: r.id } });
      created++;
    }
  }
  if (upcoming.length) await pushStaff({ type: 'info', title: 'Départs dans les 24h', message: `${upcoming.length} réservation(s) validée(s) démarrent dans les 24 prochaines heures.`, link: '/reservations' }, 'staff:upcoming24');

  // 3) Unpaid invoices reminders
  const paidByInv = payments.reduce((m, p) => { m[p.invoice_id] = round2((m[p.invoice_id] || 0) + Number(p.amount || 0)); return m; }, {});
  const openInv = invoices.filter((i) => i.total - (paidByInv[i.id] || 0) > 0.005 && ['unpaid', 'partial', 'issued', 'partially_paid'].includes(i.status));
  if (openInv.length) {
    await pushStaff({ type: 'billing', title: 'Factures à encaisser', message: `${openInv.length} facture(s) présentent un solde restant (suivi recommandé).`, link: '/invoices' }, 'staff:open-invoices');
  }

  // 4) Maintenance due soon (by next_date)
  const dueMaint = maintenance.filter((m) => m.next_date && m.next_date >= today && m.next_date <= in30);
  if (dueMaint.length) {
    await pushStaff({ type: 'maintenance', title: 'Entretiens à planifier', message: `${dueMaint.length} entretien(s) planifié(s)/à prévoir dans les 30 jours.`, link: '/maintenance' }, 'staff:maintenance-due');
  }

  // Rappels de paiement : échéance = départ − 7 jours, rappel à échéance − 2 jours.
  const payment = await runPaymentDeadlineReminders().catch((err) => {
    console.error('[reminders] paiement impossible:', err?.message || err);
    return { reminders: 0 };
  });

  return {
    ok: true,
    created: created + payment.reminders,
    payment_reminders: payment.reminders,
    emails_sent: payment.emails_sent || 0,
    email_failures: payment.emails_failed || 0,
    email_errors: payment.email_errors || [],
    scanned: { vehicles: vehicles.length, drivers: drivers.length, reservations: reservations.length, invoices: openInv.length, maintenance_due: dueMaint.length },
    ran_at: new Date().toISOString(),
    actor_user_id: actorUserId,
  };
}

export async function getAdvancedAnalytics(user) {
  const isStaff = ['admin', 'manager'].includes(user.role);
  if (!isStaff) { const e = new Error('Accès réservé au personnel'); e.status = 403; throw e; }
  const [vehiclesRaw, reservations, invoicesRaw, payments, maintenance] = await Promise.all([
    Vehicle.find().lean(),
    Reservation.find().lean(),
    Invoice.find().lean(),
    Payment.find().lean(),
    VehicleMaintenance.find().lean(),
  ]);
  const vehicles = await withDisplayStatus(vehiclesRaw);
  const invoices = invoicesRaw.filter((i) => i.status !== 'cancelled');
  const paidByInv = payments.reduce((m, p) => { m[p.invoice_id] = round2((m[p.invoice_id] || 0) + Number(p.amount || 0)); return m; }, {});

  const byMonthMap = new Map();
  const ensure = (k) => { if (!byMonthMap.has(k)) byMonthMap.set(k, { month: k, reservations: 0, revenue: 0, invoiced: 0 }); return byMonthMap.get(k); };
  for (const r of reservations) {
    const m = String(r.start_at || r.created_at || '').slice(0, 7);
    if (m) ensure(m).reservations += 1;
  }
  for (const p of payments) {
    const m = String(p.paid_at || p.created_at || '').slice(0, 7);
    if (m) ensure(m).revenue = round2(ensure(m).revenue + Number(p.amount || 0));
  }
  for (const inv of invoices) {
    const m = String(inv.issue_date || inv.created_at || '').slice(0, 7);
    if (m) ensure(m).invoiced = round2(ensure(m).invoiced + Number(inv.total || 0));
  }
  const months = [...byMonthMap.values()].sort((a, b) => a.month.localeCompare(b.month)).slice(-12);

  // utilization by vehicle (last 90 days)
  const since = addDaysStr(todayStr(), -90) + ' 00:00:00';
  const recent = reservations.filter((r) => ['validated', 'in_progress', 'completed'].includes(r.status) && r.end_at >= since);
  const missionByVeh = recent.reduce((m, r) => { if (r.vehicle_id) m[r.vehicle_id] = (m[r.vehicle_id] || 0) + 1; return m; }, {});
  const utilization = vehicles.map((v) => ({ id: v.id, label: `${v.brand} ${v.model} (${v.registration})`, missions_90d: missionByVeh[v.id] || 0, status: v.display_status || v.status }))
    .sort((a, b) => b.missions_90d - a.missions_90d);

  const maintCostByVeh = maintenance.reduce((m, x) => { if (x.vehicle_id) m[x.vehicle_id] = round2((m[x.vehicle_id] || 0) + Number(x.cost || 0)); return m; }, {});
  const topMaintenanceCost = Object.entries(maintCostByVeh).map(([id, cost]) => {
    const v = vehiclesRaw.find((x) => String(x.id) === String(id));
    return { vehicle_id: Number(id), label: v ? `${v.brand} ${v.model} (${v.registration})` : `#${id}`, cost };
  }).sort((a, b) => b.cost - a.cost).slice(0, 5);

  const totalRevenue = round2(payments.reduce((s, p) => s + Number(p.amount || 0), 0));
  const totalInvoiced = round2(invoices.reduce((s, i) => s + Number(i.total || 0), 0));
  const outstanding = round2(invoices.reduce((s, i) => s + Math.max(0, Number(i.total || 0) - (paidByInv[i.id] || 0)), 0));
  const collectionRate = totalInvoiced ? round2((totalRevenue / totalInvoiced) * 100) : 0;

  return {
    generated_at: new Date().toISOString(),
    kpis: { total_revenue: totalRevenue, total_invoiced: totalInvoiced, outstanding, collection_rate: collectionRate, vehicles: vehicles.length, reservations: reservations.length },
    series: { months },
    utilization: { top: utilization.slice(0, 8), idle: utilization.filter((u) => u.missions_90d === 0).slice(0, 8) },
    costs: { top_maintenance: topMaintenanceCost },
  };
}
