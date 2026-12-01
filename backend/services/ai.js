import { Vehicle, Reservation, Driver, Invoice, Payment, VehicleMaintenance, User, Contract, KnowledgeDocument, VehicleCategory } from '../models/index.js';
import { vehicleConflict } from './availability.js';
import { withDisplayStatus } from './vehicleStatus.js';
import { round2 } from './billing.js';
import { retrieveContext, composeRagAnswer } from './rag.js';

const nowIso = () => new Date().toISOString();
const todayStr = () => nowIso().slice(0, 10);
const addDaysStr = (base, days) => {
  const d = new Date(`${base}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};
const hoursDiff = (a, b) => Math.abs(new Date(b.replace(' ', 'T')) - new Date(a.replace(' ', 'T'))) / 36e5;

function daysUntil(dateStr) {
  if (!dateStr) return null;
  return Math.ceil((new Date(`${String(dateStr).slice(0, 10)}T00:00:00`) - new Date(`${todayStr()}T00:00:00`)) / 86400000);
}
function daysSince(dateStr) {
  if (!dateStr) return null;
  return Math.floor((new Date(`${todayStr()}T00:00:00`) - new Date(`${String(dateStr).slice(0, 10)}T00:00:00`)) / 86400000);
}

export async function buildInsights(user) {
  const isStaff = ['admin', 'manager'].includes(user.role);
  const insights = [];
  const now = nowIso().replace('T', ' ').slice(0, 19);
  const today = todayStr();
  const in30 = addDaysStr(today, 30);

  if (isStaff) {
    const [vehicles, reservations, invoices, payments, maintenance, drivers] = await Promise.all([
      Vehicle.find().lean(),
      Reservation.find().lean(),
      Invoice.find({ status: { $ne: 'cancelled' } }).lean(),
      Payment.find().lean(),
      VehicleMaintenance.find().lean(),
      Driver.find().lean(),
    ]);
    const vehiclesView = await withDisplayStatus(vehicles);
    const available = vehiclesView.filter((v) => v.display_status === 'available').length;
    const pending = reservations.filter((r) => r.status === 'pending');
    const upcoming7 = reservations.filter((r) => r.status === 'validated' && r.start_at >= now && r.start_at <= `${addDaysStr(today, 7)} 23:59:59`);

    const paidByInv = payments.reduce((m, p) => { m[p.invoice_id] = round2((m[p.invoice_id] || 0) + Number(p.amount || 0)); return m; }, {});
    const unpaidInv = invoices.filter((i) => {
      const paid = paidByInv[i.id] || 0;
      return i.total - paid > 0.005;
    });
    const overdueAmount = round2(unpaidInv.reduce((s, i) => s + (i.total - (paidByInv[i.id] || 0)), 0));

    const since30 = `${addDaysStr(today, -30)} 00:00:00`;
    const recent = reservations.filter((r) => ['validated', 'in_progress', 'completed'].includes(r.status) && r.end_at >= since30);
    const usageByVehicle = recent.reduce((m, r) => { if (r.vehicle_id) m[r.vehicle_id] = (m[r.vehicle_id] || 0) + 1; return m; }, {});
    const idle = vehiclesView.filter((v) => ['available', 'reserved'].includes(v.display_status) && !usageByVehicle[v.id]);
    const overused = vehiclesView.filter((v) => (usageByVehicle[v.id] || 0) >= 5);

    const riskyVehicles = vehicles.filter((v) => {
      const ins = daysUntil(v.insurance_expiry);
      const ct = daysUntil(v.technical_inspection_expiry);
      return (ins != null && ins <= 30) || (ct != null && ct <= 30);
    });
    const riskyDrivers = drivers.filter((d) => {
      const lic = daysUntil(d.license_expiry);
      return lic != null && lic <= 30;
    });
    const latestMaint = new Map();
    for (const m of maintenance) {
      const key = `${m.vehicle_id}:${m.type}`;
      if (!latestMaint.has(key) || String(m.maintenance_date) > String(latestMaint.get(key).maintenance_date)) latestMaint.set(key, m);
    }
    const dueMaint = [...latestMaint.values()].filter((m) => m.next_date && m.next_date <= in30);

    if (pending.length) {
      insights.push({ type: 'action', level: pending.length >= 5 ? 'high' : 'medium', title: 'Demandes en attente', message: `${pending.length} demande(s) de réservation attendent une décision.`, recommendation: 'Validez ou refusez les demandes pour confirmer la disponibilité et générer les contrats.' });
    }
    if (upcoming7.length && available < Math.ceil(upcoming7.length / 2)) {
      insights.push({ type: 'risk', level: 'high', title: 'Tension de disponibilité', message: `${upcoming7.length} réservation(s) validée(s) dans les 7 prochains jours pour ${available} véhicule(s) disponible(s).`, recommendation: 'Vérifiez les affectations et anticipez un véhicule de secours si besoin.' });
    }
    if (idle.length) {
      insights.push({ type: 'optimization', level: 'low', title: 'Véhicules sous-utilisés', message: `${idle.length} véhicule(s) sans mission sur les 30 derniers jours.`, recommendation: 'Envisagez de privilégier ces véhicules pour équilibrer l’usure et le coût.' });
    }
    if (overused.length) {
      insights.push({ type: 'optimization', level: 'medium', title: 'Véhicules très sollicités', message: `${overused.length} véhicule(s) ont effectué au moins 5 missions sur 30 jours.`, recommendation: 'Planifiez un contrôle préventif pour limiter les pannes.' });
    }
    if (riskyVehicles.length || riskyDrivers.length || dueMaint.length) {
      const parts = [];
      if (riskyVehicles.length) parts.push(`${riskyVehicles.length} véhicule(s) avec assurance/CT à échéance`);
      if (riskyDrivers.length) parts.push(`${riskyDrivers.length} permis à échéance`);
      if (dueMaint.length) parts.push(`${dueMaint.length} entretien(s) à prévoir`);
      insights.push({ type: 'risk', level: 'high', title: 'Conformité & maintenance', message: parts.join(', ') + '.', recommendation: 'Traitez les éléments expirés ou proches de l’échéance pour éviter immobilisations et non-conformités.' });
    }
    if (unpaidInv.length) {
      insights.push({ type: 'finance', level: overdueAmount > 0 ? 'medium' : 'low', title: 'Encaissements en attente', message: `${unpaidInv.length} facture(s) non soldée(s), reste à encaisser ${formatAr(overdueAmount)}.`, recommendation: 'Relancez les clients ou enregistrez les paiements partiels pour suivre le solde.' });
    }

    // Predictive maintenance (AI)
    const pred = computeFleetHealth(vehiclesView, maintenance, reservations);
    const critical = pred.filter((p) => p.health.level === 'critical');
    const warning = pred.filter((p) => p.health.level === 'warning');
    if (critical.length) {
      insights.push({ type: 'risk', level: 'high', title: 'Maintenance prédictive : risques critiques', message: `${critical.length} véhicule(s) présentent un risque élevé (usure, kilométrage ou échéances). Priorité : ${critical.slice(0, 2).map((p) => p.label).join(', ')}.`, recommendation: 'Planifiez un contrôle/entretien immédiat pour éviter une panne ou immobilisation.' });
    } else if (warning.length) {
      insights.push({ type: 'optimization', level: 'medium', title: 'Maintenance prédictive : vigilance', message: `${warning.length} véhicule(s) nécessitent une surveillance (prochain entretien ou usage élevé).`, recommendation: 'Anticipez les entretiens pour lisser la charge et réduire les coûts imprévus.' });
    }

    // Demand forecast (AI)
    const forecast = computeDemandForecast(reservations);
    if (forecast.next7.peakDay) {
      insights.push({ type: 'info', level: forecast.next7.utilizationPct >= 70 ? 'medium' : 'low', title: 'Prévision de demande (7 jours)', message: `Occupation prévue ~${forecast.next7.utilizationPct}% · pic attendu ${forecast.next7.peakDay.label} (${forecast.next7.peakDay.count} mission(s)). Tendance : ${forecast.trend.label}.`, recommendation: forecast.next7.utilizationPct >= 70 ? 'Anticipez les affectations et limitez les indisponibilités sur les jours de pointe.' : 'Capacité suffisante à court terme, optimisez la répartition des véhicules.' });
    }

    // Cost anomaly (AI)
    const maintCosts = maintenance.map((m) => Number(m.cost || 0)).filter((c) => c > 0).sort((a, b) => a - b);
    if (maintCosts.length >= 4) {
      const med = maintCosts[Math.floor(maintCosts.length / 2)];
      const high = maintenance.filter((m) => Number(m.cost || 0) > med * 3 && Number(m.cost || 0) >= 50000);
      if (high.length) {
        insights.push({ type: 'finance', level: 'medium', title: 'Coûts d’entretien atypiques', message: `${high.length} intervention(s) présentent un coût nettement supérieur à la médiane (${formatAr(round2(med))}).`, recommendation: 'Analysez ces dépenses (pièces, prestataires, véhicules récurrents) pour identifier des économies possibles.' });
      }
    }

    if (!insights.length) {
      insights.push({ type: 'ok', level: 'low', title: 'Activité stable', message: 'Aucune anomalie majeure détectée sur la flotte, les réservations et la facturation.', recommendation: 'Continuez le suivi régulier des demandes et des échéances.' });
    }
  } else {
    const mineFilter = { $or: [{ user_id: user.id }, { driver_id: user.driver_id ?? 0 }] };
    const reservations = await Reservation.find(mineFilter).lean();
    const pending = reservations.filter((r) => r.status === 'pending').length;
    const upcoming = reservations.filter((r) => ['validated', 'in_progress'].includes(r.status) && r.end_at >= now).length;
    let unpaidCount = 0, due = 0;
    if (user.role !== 'driver') {
      const myRes = reservations.map((r) => r.id);
      const invoices = await Invoice.find({ reservation_id: { $in: myRes }, status: { $ne: 'cancelled' } }).lean();
      const invIds = invoices.map((i) => i.id);
      const payments = await Payment.find({ invoice_id: { $in: invIds } }).lean();
      const paidByInv = payments.reduce((m, p) => { m[p.invoice_id] = round2((m[p.invoice_id] || 0) + Number(p.amount || 0)); return m; }, {});
      const open = invoices.filter((i) => i.total - (paidByInv[i.id] || 0) > 0.005);
      unpaidCount = open.length;
      due = round2(open.reduce((s, i) => s + (i.total - (paidByInv[i.id] || 0)), 0));
    }
    if (pending) insights.push({ type: 'action', level: 'medium', title: 'Demandes en cours', message: `${pending} de vos demande(s) sont en attente de validation.`, recommendation: 'Vous serez notifié de l’évolution du statut dans vos réservations.' });
    if (upcoming) insights.push({ type: 'info', level: 'low', title: 'Réservations à venir', message: `${upcoming} réservation(s) validée(s) ou en cours à venir.`, recommendation: 'Vérifiez les horaires de départ et les documents (contrat/facture) associés.' });
    if (unpaidCount) insights.push({ type: 'finance', level: 'medium', title: 'Factures à régler', message: `${unpaidCount} facture(s) avec un solde restant de ${formatAr(due)}.`, recommendation: 'Contactez le service gestion pour régulariser le paiement.' });
    if (!insights.length) insights.push({ type: 'ok', level: 'low', title: 'Tout est en ordre', message: 'Aucune action urgente détectée sur vos réservations.', recommendation: 'Vous pouvez créer une nouvelle demande si besoin.' });
  }

  return { generated_at: nowIso(), insights };
}

function computeFleetHealth(vehicles, maintenance, reservations) {
  const today = todayStr();
  const lastMaintByVehicle = new Map();
  const maintCountByVehicle = new Map();
  for (const m of maintenance) {
    if (!m.vehicle_id) continue;
    maintCountByVehicle.set(m.vehicle_id, (maintCountByVehicle.get(m.vehicle_id) || 0) + 1);
    const prev = lastMaintByVehicle.get(m.vehicle_id);
    if (!prev || String(m.maintenance_date) > String(prev.maintenance_date) || (String(m.maintenance_date) === String(prev.maintenance_date) && (m.id || 0) > (prev.id || 0))) {
      lastMaintByVehicle.set(m.vehicle_id, m);
    }
  }
  const usage = reservations.reduce((m, r) => {
    if (r.vehicle_id && ['validated', 'in_progress', 'completed'].includes(r.status)) m[r.vehicle_id] = (m[r.vehicle_id] || 0) + 1;
    return m;
  }, {});

  return vehicles.map((v) => {
    let score = 100;
    const factors = [];
    const last = lastMaintByVehicle.get(v.id);
    const mileage = Number(v.mileage || 0);

    // age
    const age = v.year ? (new Date().getFullYear() - Number(v.year)) : null;
    if (age != null) {
      if (age >= 12) { score -= 18; factors.push(`Véhicule ancien (${age} ans)`); }
      else if (age >= 8) { score -= 10; factors.push(`Âge élevé (${age} ans)`); }
      else if (age >= 5) { score -= 4; }
    }
    // mileage
    if (mileage >= 180000) { score -= 18; factors.push(`Kilométrage très élevé (${mileage.toLocaleString('fr-FR')} km)`); }
    else if (mileage >= 120000) { score -= 10; factors.push(`Kilométrage élevé (${mileage.toLocaleString('fr-FR')} km)`); }
    else if (mileage >= 80000) { score -= 4; }

    // since last maintenance
    if (last) {
      const since = daysSince(last.maintenance_date);
      if (since != null && since > 180) { score -= 14; factors.push(`Dernier entretien il y a ${since} jours`); }
      else if (since != null && since > 120) { score -= 7; factors.push(`Entretien ancien (${since} jours)`); }
      const kmSince = mileage - Number(last.mileage || 0);
      if (Number.isFinite(kmSince) && kmSince >= 15000) { score -= 14; factors.push(`~${Math.max(0, Math.round(kmSince / 100) * 100).toLocaleString('fr-FR')} km depuis le dernier entretien`); }
      else if (Number.isFinite(kmSince) && kmSince >= 10000) { score -= 7; factors.push(`Usage notable depuis le dernier entretien`); }
      if (last.next_date) {
        const d = daysUntil(last.next_date);
        if (d != null && d < 0) { score -= 18; factors.push(`Entretien en retard de ${Math.abs(d)} jour(s)`); }
        else if (d != null && d <= 15) { score -= 10; factors.push(`Entretien prévu dans ${d} jour(s)`); }
        else if (d != null && d <= 30) { score -= 5; }
      }
      if (last.next_mileage && mileage >= Number(last.next_mileage)) { score -= 18; factors.push('Seuil kilométrique d’entretien dépassé'); }
      else if (last.next_mileage && mileage >= Number(last.next_mileage) - 1000) { score -= 8; factors.push('Seuil kilométrique proche'); }
    } else {
      score -= 8; factors.push('Aucun historique d’entretien enregistré');
    }

    // compliance docs
    const ins = daysUntil(v.insurance_expiry);
    if (ins != null && ins < 0) { score -= 18; factors.push('Assurance expirée'); }
    else if (ins != null && ins <= 15) { score -= 10; factors.push(`Assurance expire dans ${ins} jour(s)`); }
    else if (ins != null && ins <= 30) { score -= 4; }
    const ct = daysUntil(v.technical_inspection_expiry);
    if (ct != null && ct < 0) { score -= 18; factors.push('Contrôle technique expiré'); }
    else if (ct != null && ct <= 15) { score -= 10; factors.push(`CT expire dans ${ct} jour(s)`); }
    else if (ct != null && ct <= 30) { score -= 4; }

    // usage intensity
    const missions = usage[v.id] || 0;
    if (missions >= 12) { score -= 6; factors.push(`Très sollicité (${missions} missions)`); }
    else if (missions >= 6) { score -= 3; }

    score = Math.max(0, Math.min(100, Math.round(score)));
    const level = score < 45 ? 'critical' : score < 70 ? 'warning' : 'good';
    const action = level === 'critical' ? 'Planifier un entretien/contrôle prioritaire'
      : level === 'warning' ? 'Prévoir un entretien préventif prochainement'
      : 'Continuer le suivi normal';
    return {
      id: v.id,
      label: `${v.brand} ${v.model} (${v.registration})`,
      registration: v.registration,
      brand: v.brand,
      model: v.model,
      mileage,
      year: v.year ?? null,
      missions,
      maintenances: maintCountByVehicle.get(v.id) || 0,
      last_maintenance: last ? { date: last.maintenance_date, type: last.type, mileage: last.mileage ?? null, next_date: last.next_date ?? null, next_mileage: last.next_mileage ?? null } : null,
      health: { score, level },
      factors: factors.slice(0, 4),
      recommendation: action,
    };
  }).sort((a, b) => a.health.score - b.health.score);
}

export async function fleetHealth(user) {
  if (!['admin', 'manager'].includes(user.role)) {
    const err = new Error('Accès réservé au personnel');
    err.status = 403;
    throw err;
  }
  const [vehiclesRaw, maintenance, reservations] = await Promise.all([
    Vehicle.find().lean(),
    VehicleMaintenance.find().lean(),
    Reservation.find().lean(),
  ]);
  const vehicles = await withDisplayStatus(vehiclesRaw);
  const items = computeFleetHealth(vehicles, maintenance, reservations);
  const summary = {
    total: items.length,
    critical: items.filter((i) => i.health.level === 'critical').length,
    warning: items.filter((i) => i.health.level === 'warning').length,
    good: items.filter((i) => i.health.level === 'good').length,
    average_score: items.length ? Math.round(items.reduce((s, i) => s + i.health.score, 0) / items.length) : 100,
  };
  return { generated_at: nowIso(), summary, vehicles: items };
}

function computeDemandForecast(reservations) {
  const today = todayStr();
  const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const active = reservations.filter((r) => ['pending', 'validated', 'in_progress', 'completed'].includes(r.status));
  const dowCounts = Array(7).fill(0);
  const dowTotals = Array(7).fill(0);
  const byMonth = new Map();

  for (const r of active) {
    const d = new Date(`${String(r.start_at).slice(0, 10)}T00:00:00`);
    if (Number.isNaN(d.getTime())) continue;
    const dow = d.getDay();
    dowCounts[dow] += 1;
    dowTotals[dow] += 1;
    const ym = String(r.start_at).slice(0, 7);
    byMonth.set(ym, (byMonth.get(ym) || 0) + 1);
  }

  const totalActive = active.length || 1;
  // next 7 days prediction by DOW frequency
  const nextDays = [];
  for (let i = 0; i < 7; i++) {
    const ds = addDaysStr(today, i);
    const dow = new Date(`${ds}T00:00:00`).getDay();
    const prob = dowCounts[dow] / Math.max(1, Math.max(...dowCounts, 1));
    const expected = Math.round((dowCounts[dow] / Math.max(1, active.length / 7 || 1)) * 10) / 10; // rough
    // simpler: expected missions proportional to historical dow share
    const share = dowCounts[dow] / totalActive;
    const est = Math.max(0, Math.round(share * Math.min(active.length, 30) * (7 / Math.max(1, new Set(active.map((r) => String(r.start_at).slice(0, 10))).size || 1)) * 10) / 10);
    nextDays.push({ date: ds, day: dayNames[dow], score: Math.round(prob * 100), historical: dowCounts[dow] });
  }
  // normalize to estimate counts: use average per active day scaled
  const uniqueDays = new Set(active.map((r) => String(r.start_at).slice(0, 10))).size || 1;
  const avgPerDay = active.length / uniqueDays;
  const next7 = nextDays.map((d) => ({ ...d, estimated: Math.round((d.score / 100) * avgPerDay * 10) / 10 }));
  const peak = next7.reduce((a, b) => (b.estimated > a.estimated ? b : a), next7[0]);
  const utilizationPct = Math.min(99, Math.round((avgPerDay / Math.max(1, 1)) * 20 + (peak?.score || 0) * 0.3)); // heuristic indicator

  // trend: compare last 30 vs previous 30
  const since30 = addDaysStr(today, -30);
  const since60 = addDaysStr(today, -60);
  const last30 = active.filter((r) => String(r.start_at).slice(0, 10) >= since30).length;
  const prev30 = active.filter((r) => String(r.start_at).slice(0, 10) >= since60 && String(r.start_at).slice(0, 10) < since30).length;
  let trend = { label: 'stable', deltaPct: 0, last30, prev30 };
  if (prev30 === 0 && last30 > 0) trend = { label: 'en hausse', deltaPct: 100, last30, prev30 };
  else if (prev30 > 0) {
    const delta = Math.round(((last30 - prev30) / prev30) * 100);
    trend = { label: delta > 10 ? 'en hausse' : delta < -10 ? 'en baisse' : 'stable', deltaPct: delta, last30, prev30 };
  }

  const busiestDow = dowCounts.map((c, i) => ({ day: dayNames[i], count: c })).sort((a, b) => b.count - a.count)[0] || null;
  const months = [...byMonth.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-6).map(([month, count]) => ({ month, count }));

  return {
    next7: { days: next7, peakDay: peak ? { date: peak.date, label: peak.day, estimated: peak.estimated, count: peak.historical } : null, utilizationPct: Math.max(5, Math.min(95, utilizationPct)) },
    trend,
    busiestDayOfWeek: busiestDow,
    byMonth,
  };
}

export async function demandForecast(user) {
  if (!['admin', 'manager'].includes(user.role)) {
    const err = new Error('Accès réservé au personnel');
    err.status = 403;
    throw err;
  }
  const reservations = await Reservation.find().lean();
  const forecast = computeDemandForecast(reservations);
  return { generated_at: nowIso(), ...forecast };
}

export async function recommendVehicles({ start_at, end_at, passengers = 1, purpose = '', destination = '' }) {
  if (!start_at || !end_at || end_at <= start_at) return { recommendations: [] };
  const seats = Math.max(1, Number(passengers) || 1);
  const candidates = await Vehicle.find({ status: { $nin: ['maintenance', 'out_of_service'] }, seats: { $gte: seats } }).lean();
  const free = [];
  for (const v of candidates) {
    const clash = await vehicleConflict(null, v.id, start_at, end_at);
    if (!clash) free.push(v);
  }
  const [enriched, reservations, maintenance] = await Promise.all([
    withDisplayStatus(free),
    Reservation.find({ status: { $in: ['completed', 'in_progress', 'validated'] } }).lean(),
    VehicleMaintenance.find().lean(),
  ]);
  const usage = reservations.reduce((m, r) => { if (r.vehicle_id) m[r.vehicle_id] = (m[r.vehicle_id] || 0) + 1; return m; }, {});
  const hours = Math.max(1, hoursDiff(start_at, end_at));
  const longTrip = hours >= 8;
  const many = seats >= 6;
  const healthItems = computeFleetHealth(enriched, maintenance, reservations);
  const healthById = new Map(healthItems.map((h) => [h.id, h.health]));

  const scored = enriched.map((v) => {
    let score = 50;
    const reasons = [];
    const seatGap = (v.seats || 0) - seats;
    if (seatGap === 0) { score += 18; reasons.push('Capacité parfaitement adaptée'); }
    else if (seatGap <= 2) { score += 10; reasons.push('Capacité adaptée avec marge'); }
    else { score -= Math.min(12, seatGap); }

    if (v.display_status === 'available') { score += 8; reasons.push('Disponible immédiatement'); }
    if ((v.daily_rate || 0) > 0) { score += Math.max(0, 10 - Math.min(10, (v.daily_rate / 100000))); reasons.push('Tarif compétitif'); }
    const past = usage[v.id] || 0;
    if (past === 0) { score += 6; reasons.push('Peu utilisé récemment (équilibrage de flotte)'); }
    else if (past <= 3) { score += 3; }
    if (many && ['Minibus', 'Camion', 'Utilitaire', 'SUV', '4x4'].some((c) => (v.category_name || '').includes(c))) { score += 4; }
    if (longTrip && (v.fuel_type === 'diesel' || v.fuel_type === 'hybride')) { score += 4; reasons.push('Adapté aux trajets longs'); }
    if (v.mileage != null && v.mileage < 100000) { score += 2; }
    const h = healthById.get(v.id);
    if (h) {
      if (h.level === 'good') { score += 4; reasons.push('Bon état (score santé flotte)'); }
      else if (h.level === 'critical') { score -= 12; reasons.push('État à surveiller (maintenance recommandée)'); }
      else { score -= 4; }
    }

    const label = `${v.brand} ${v.model} (${v.registration})`;
    return {
      id: v.id, registration: v.registration, brand: v.brand, model: v.model, seats: v.seats,
      category_name: v.category_name ?? null, daily_rate: v.daily_rate ?? 0, fuel_type: v.fuel_type,
      display_status: v.display_status, score: Math.round(score), reasons: reasons.slice(0, 3), label,
      health: h ? h.score : null,
    };
  }).sort((a, b) => b.score - a.score || (a.daily_rate || 0) - (b.daily_rate || 0));

  return { recommendations: scored.slice(0, 5), total_available: scored.length };
}

function normalize(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, ''); }
function formatAr(n) { return `${Number(n || 0).toLocaleString('fr-FR')} Ar`; }
function pct(part, total) { return total ? round2((part / total) * 100) : 0; }

const STATUS_LABELS = {
  reservation: {
    draft: 'brouillon', pending: 'en attente', validated: 'validée', rejected: 'refusée',
    in_progress: 'en cours', completed: 'terminée', cancelled: 'annulée', expired: 'expirée',
  },
  invoice: { draft: 'brouillon', issued: 'émise', partially_paid: 'partiellement payée', partial: 'partiellement payée', paid: 'payée', cancelled: 'annulée', unpaid: 'impayée' },
  vehicle: { available: 'disponible', reserved: 'réservé', in_mission: 'en mission', maintenance: 'en maintenance', out_of_service: 'hors service' },
  driver: { available: 'disponible', on_mission: 'en mission', unavailable: 'indisponible' },
  paymentMethod: { especes: 'espèces', mobile_money: 'mobile money', virement: 'virement', cheque: 'chèque', carte: 'carte' },
  fuel: { diesel: 'diesel', essence: 'essence', hybride: 'hybride', electrique: 'électrique' },
};

function labelStatus(kind, key) { return (STATUS_LABELS[kind] && STATUS_LABELS[kind][key]) || String(key || 'inconnu').replace(/_/g, ' '); }

function countBy(arr, keyFn) {
  const m = new Map();
  for (const x of arr) { const k = keyFn(x); m.set(k, (m.get(k) || 0) + 1); }
  return m;
}

async function getPlatformStats(user) {
  const isStaff = ['admin', 'manager'].includes(user.role);
  const now = nowIso().replace('T', ' ').slice(0, 19);

  if (isStaff) {
    const [vehiclesRaw, reservations, invoicesRaw, payments, drivers, users, maintenance, contracts, categories, docs] = await Promise.all([
      Vehicle.find().lean(),
      Reservation.find().lean(),
      Invoice.find().lean(),
      Payment.find().lean(),
      Driver.find().lean(),
      User.find().lean(),
      VehicleMaintenance.find().lean(),
      Contract.find().lean(),
      VehicleCategory.find().lean(),
      KnowledgeDocument.find({}, { id: 1, title: 1 }).lean(),
    ]);
    const vehicles = await withDisplayStatus(vehiclesRaw);
    const invoicesActive = invoicesRaw.filter((i) => i.status !== 'cancelled');

    const paidByInv = payments.reduce((m, p) => { m[p.invoice_id] = round2((m[p.invoice_id] || 0) + Number(p.amount || 0)); return m; }, {});
    const recettes = round2(payments.reduce((s, p) => s + Number(p.amount || 0), 0));
    const totalFacture = round2(invoicesActive.reduce((s, i) => s + Number(i.total || 0), 0));
    const soldeRestant = round2(invoicesActive.reduce((s, i) => s + Math.max(0, Number(i.total || 0) - (paidByInv[i.id] || 0)), 0));

    const resByStatus = countBy(reservations, (r) => r.status || 'inconnu');
    const invByStatus = countBy(invoicesRaw, (i) => i.status || 'inconnu');
    const vehByStatus = countBy(vehicles, (v) => v.display_status || v.status || 'inconnu');
    const vehByFuel = countBy(vehiclesRaw, (v) => v.fuel_type || 'inconnu');
    const drvByStatus = countBy(drivers, (d) => d.status || 'inconnu');
    const payByMethod = countBy(payments, (p) => p.method || 'inconnu');
    const amountByMethod = payments.reduce((m, p) => { const k = p.method || 'inconnu'; m[k] = round2((m[k] || 0) + Number(p.amount || 0)); return m; }, {});

    return {
      scope: 'all', isStaff, now,
      counts: {
        reservations: reservations.length, invoices: invoicesRaw.length, invoicesActive: invoicesActive.length,
        payments: payments.length, vehicles: vehicles.length, drivers: drivers.length, users: users.length,
        maintenance: maintenance.length, contracts: contracts.length, categories: categories.length, documents: docs.length,
      },
      finance: { recettes, totalFacture, soldeRestant },
      byStatus: { reservations: resByStatus, invoices: invByStatus, vehicles: vehByStatus, drivers: drvByStatus },
      by: { fuel: vehByFuel, paymentMethod: payByMethod },
      amounts: { paymentMethod: amountByMethod },
      raw: { reservations, invoicesRaw, invoicesActive, payments, vehicles, vehiclesRaw, drivers },
    };
  }

  const mineFilter = { $or: [{ user_id: user.id }, { driver_id: user.driver_id ?? 0 }] };
  const reservations = await Reservation.find(mineFilter).lean();
  let invoices = [], payments = [], contracts = [];
  if (user.role !== 'driver') {
    const myRes = reservations.map((r) => r.id);
    invoices = await Invoice.find({ reservation_id: { $in: myRes } }).lean();
    const invIds = invoices.map((i) => i.id);
    payments = await Payment.find({ invoice_id: { $in: invIds } }).lean();
    contracts = await Contract.find({ reservation_id: { $in: myRes } }).lean();
  }
  const invoicesActive = invoices.filter((i) => i.status !== 'cancelled');
  const paidByInv = payments.reduce((m, p) => { m[p.invoice_id] = round2((m[p.invoice_id] || 0) + Number(p.amount || 0)); return m; }, {});
  const recettes = round2(payments.reduce((s, p) => s + Number(p.amount || 0), 0));
  const totalFacture = round2(invoicesActive.reduce((s, i) => s + Number(i.total || 0), 0));
  const soldeRestant = round2(invoicesActive.reduce((s, i) => s + Math.max(0, Number(i.total || 0) - (paidByInv[i.id] || 0)), 0));
  const resByStatus = countBy(reservations, (r) => r.status || 'inconnu');
  const invByStatus = countBy(invoices, (i) => i.status || 'inconnu');
  return {
    scope: 'mine', isStaff, now,
    counts: { reservations: reservations.length, invoices: invoices.length, invoicesActive: invoicesActive.length, payments: payments.length, contracts: contracts.length },
    finance: { recettes, totalFacture, soldeRestant },
    byStatus: { reservations: resByStatus, invoices: invByStatus },
    by: {}, amounts: {},
    raw: { reservations, invoices, invoicesActive, payments },
  };
}

function fmtMap(map, kind, total) {
  if (!map || !map.size) return 'aucune donnée';
  const entries = [...map.entries()].sort((a, b) => b[1] - a[1]);
  return entries.map(([k, v]) => `${labelStatus(kind, k)} : ${v}${total ? ` (${pct(v, total)}%)` : ''}`).join(', ');
}

function answerFromStats(text, stats) {
  const s = stats;
  const t = text;
  const staff = s.isStaff;
  const scopeNote = staff ? '' : ' (sur vos données)';

  const wantsPct = /pourcent|%|taux|repartition|proportion/.test(t);
  const wantsAll = /tout|ensemble|global|generaux|general|bilan|resume|apercu|situation|statistiques? global|toutes? (les )?stat/.test(t);
  const asksCount = /combien|nombre|total|compte/.test(t) || wantsPct || /stat/.test(t);

  if (/reservation|demande|mission/.test(t) && (asksCount || wantsPct || /statut|etat/.test(t))) {
    const total = s.counts.reservations;
    let msg = `Nombre total de réservations${scopeNote} : ${total}.`;
    if (s.byStatus.reservations && s.byStatus.reservations.size) {
      msg += ` Répartition : ${fmtMap(s.byStatus.reservations, 'reservation', total)}.`;
    }
    if (wantsPct && total) {
      const val = (s.byStatus.reservations.get('validated') || 0) + (s.byStatus.reservations.get('completed') || 0);
      msg += ` Taux validées/terminées : ${pct(val, total)}%.`;
    }
    return msg;
  }

  if (/facture/.test(t) && (asksCount || wantsPct || /statut|etat/.test(t)) && !/paiement|encaisse|recette|revenu|chiffre/.test(t)) {
    const total = s.counts.invoices;
    let msg = `Nombre total de factures${scopeNote} : ${total}.`;
    if (s.byStatus.invoices && s.byStatus.invoices.size) {
      msg += ` Répartition : ${fmtMap(s.byStatus.invoices, 'invoice', total)}.`;
    }
    msg += ` Montant total facturé (hors annulées) : ${formatAr(s.finance.totalFacture)} ; solde restant : ${formatAr(s.finance.soldeRestant)}.`;
    if (wantsPct && total) {
      const paid = s.byStatus.invoices.get('paid') || 0;
      msg += ` Part soldée : ${pct(paid, total)}% des factures.`;
    }
    return msg;
  }

  if (/recette|encaisse|paiement|chiffre|revenu|solde|impaye/.test(t)) {
    let msg = `Recettes encaissées${scopeNote} : ${formatAr(s.finance.recettes)} (sur ${s.counts.payments} paiement(s)).`;
    msg += ` Total facturé (hors annulées) : ${formatAr(s.finance.totalFacture)} ; solde restant à encaisser : ${formatAr(s.finance.soldeRestant)}.`;
    if (s.finance.totalFacture > 0) msg += ` Taux d'encaissement : ${pct(s.finance.recettes, s.finance.totalFacture)}% du montant facturé.`;
    if (staff && s.amounts && s.amounts.paymentMethod && Object.keys(s.amounts.paymentMethod).length) {
      const byM = Object.entries(s.amounts.paymentMethod).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${labelStatus('paymentMethod', k)} : ${formatAr(v)}`).join(', ');
      msg += ` Répartition par moyen : ${byM}.`;
    }
    return msg;
  }

  if (/vehicule|voiture|flotte|parc/.test(t) && (asksCount || wantsPct || /statut|etat|categorie|carburant|fuel/.test(t)) && !/disponib/.test(t)) {
    if (!staff) return `Nombre total de vos réservations liées à des véhicules : ${s.counts.reservations}. Pour le détail de la flotte, contactez le personnel.`;
    let msg = `Nombre total de véhicules : ${s.counts.vehicles}.`;
    if (s.byStatus.vehicles && s.byStatus.vehicles.size) msg += ` Par statut : ${fmtMap(s.byStatus.vehicles, 'vehicle', s.counts.vehicles)}.`;
    if (s.by.fuel && s.by.fuel.size) msg += ` Par carburant : ${fmtMap(s.by.fuel, 'fuel', s.counts.vehicles)}.`;
    if (wantsPct && s.counts.vehicles) {
      const avail = s.byStatus.vehicles.get('available') || 0;
      msg += ` Taux de disponibilité : ${pct(avail, s.counts.vehicles)}%.`;
    }
    return msg;
  }

  if (/conducteur|chauffeur|driver/.test(t) && (asksCount || wantsPct || /statut|etat/.test(t))) {
    if (!staff) return `Vous n'avez pas accès aux statistiques des conducteurs.`;
    let msg = `Nombre total de conducteurs : ${s.counts.drivers}.`;
    if (s.byStatus.drivers && s.byStatus.drivers.size) msg += ` Répartition : ${fmtMap(s.byStatus.drivers, 'driver', s.counts.drivers)}.`;
    return msg;
  }

  if (/utilisateur|compte|user/.test(t) && (asksCount || wantsPct)) {
    if (!staff) return `Information disponible pour le personnel uniquement.`;
    return `Nombre total d'utilisateurs : ${s.counts.users}.`;
  }

  if (/contrat/.test(t) && (asksCount || wantsPct)) {
    return `Nombre total de contrats${scopeNote} : ${s.counts.contracts || 0}.`;
  }

  if (/maintenance|entretien/.test(t) && (asksCount || wantsPct)) {
    if (!staff) return `Les informations de maintenance détaillées sont réservées au personnel.`;
    return `Nombre total d'opérations de maintenance enregistrées : ${s.counts.maintenance}.`;
  }

  if (/document|base de connaissance|rag|fichier importe/.test(t) && (asksCount || /combien/.test(t))) {
    if (!staff) return `Les documents de la base de connaissances sont gérés par le personnel.`;
    return `Nombre de documents importés dans la base de connaissances : ${s.counts.documents}.`;
  }

  if (wantsAll || (/stat/.test(t) && !/disponib|demain/.test(t))) {
    const parts = [];
    parts.push(`Réservations${scopeNote} : ${s.counts.reservations} (${fmtMap(s.byStatus.reservations, 'reservation', s.counts.reservations)})`);
    parts.push(`Factures${scopeNote} : ${s.counts.invoices} (${fmtMap(s.byStatus.invoices, 'invoice', s.counts.invoices)})`);
    parts.push(`Recettes encaissées : ${formatAr(s.finance.recettes)} ; Total facturé (hors annulées) : ${formatAr(s.finance.totalFacture)} ; Solde restant : ${formatAr(s.finance.soldeRestant)}`);
    if (staff) {
      parts.push(`Véhicules : ${s.counts.vehicles} (${fmtMap(s.byStatus.vehicles, 'vehicle', s.counts.vehicles)})`);
      parts.push(`Conducteurs : ${s.counts.drivers} (${fmtMap(s.byStatus.drivers, 'driver', s.counts.drivers)})`);
      parts.push(`Utilisateurs : ${s.counts.users}, Contrats : ${s.counts.contracts}, Maintenances : ${s.counts.maintenance}, Documents RAG : ${s.counts.documents}`);
    } else {
      parts.push(`Contrats : ${s.counts.contracts || 0}, Paiements : ${s.counts.payments}`);
    }
    return parts.join('\n');
  }

  if (asksCount) {
    const parts = [`Réservations : ${s.counts.reservations}`, `Factures : ${s.counts.invoices}`, `Recettes encaissées : ${formatAr(s.finance.recettes)}`, `Solde restant : ${formatAr(s.finance.soldeRestant)}`];
    if (staff) parts.push(`Véhicules : ${s.counts.vehicles}`, `Conducteurs : ${s.counts.drivers}`, `Contrats : ${s.counts.contracts}`, `Utilisateurs : ${s.counts.users}`);
    return `Voici les principaux chiffres${scopeNote} : ${parts.join(', ')}.`;
  }

  return null;
}

export async function assistantReply(user, message) {
  const text = normalize(message);
  const isStaff = ['admin', 'manager'].includes(user.role);
  const now = nowIso().replace('T', ' ').slice(0, 19);

  const reply = (answer, suggestions = [], extra = {}) => ({ answer, suggestions, ...extra });

  if (/^(bonjour|salut|hello|coucou|bonsoir)\b/.test(text)) {
    return reply(`Bonjour ${user.first_name} ! Je peux calculer des statistiques, prédire les risques de maintenance, prévoir la demande et répondre à partir des documents importés (RAG).`, ['Statistiques globales', 'Santé de la flotte', 'Prévisions de demande']);
  }

  // Fleet health / predictive maintenance
  if (isStaff && (/sante|santé|health|risque|panne|entretien|maintenance|a entretenir|a controler|à entretenir|à contrôler/.test(text)) && (/vehicule|voiture|flotte|parc|prevision|prediction|prédiction|prévision|quel|quels|priori|urgent/.test(text) || /risque|panne/.test(text))) {
    const fh = await fleetHealth(user);
    const crit = fh.vehicles.filter((v) => v.health.level === 'critical');
    const warn = fh.vehicles.filter((v) => v.health.level === 'warning');
    if (!crit.length && !warn.length) return reply(`Santé de la flotte : score moyen ${fh.summary.average_score}/100, aucun véhicule critique détecté.`, ['Statistiques globales', 'Prévisions de demande']);
    const top = [...crit, ...warn].slice(0, 3).map((v) => `${v.label} (score ${v.health.score}/100${v.factors[0] ? `, ${v.factors[0].toLowerCase()}` : ''})`).join(' ; ');
    return reply(`Analyse prédictive maintenance : ${crit.length} critique(s), ${warn.length} à surveiller, score moyen ${fh.summary.average_score}/100. Priorités : ${top}.`, ['Voir les véhicules', 'Prévisions de demande'], { data: { fleet_health_summary: fh.summary } });
  }

  // Demand forecast
  if (isStaff && (/prevision|prévision|demande|occupation|charge|affluence|tendance|pic|forecast/.test(text)) && (/reservation|semaine|jour|avenir|prochain|7 jours|mois|flotte|planning/.test(text) || /prevision|prévision|tendance|pic|forecast/.test(text))) {
    const fc = await demandForecast(user);
    const peak = fc.next7.peakDay ? `${fc.next7.peakDay.label} (${fc.next7.peakDay.date})` : 'non déterminé';
    return reply(`Prévision de demande : tendance ${fc.trend.label} (${fc.trend.deltaPct >= 0 ? '+' : ''}${fc.trend.deltaPct}% vs 30 j précédents). Pic attendu sur les 7 prochains jours : ${peak}. Jour historiquement le plus chargé : ${fc.busiestDayOfWeek?.day || '—'} (${fc.busiestDayOfWeek?.count || 0} missions).`, ['Santé de la flotte', 'Statistiques globales']);
  }

  const statsIntent = /combien|nombre|total|recette|encaisse|chiffre|revenu|solde|impaye|pourcent|%|taux|repartition|proportion|stat|statistique|bilan|resume|apercu|situation|facture|reservation|demande|mission|vehicule|voiture|flotte|parc|conducteur|chauffeur|utilisateur|contrat|maintenance|entretien|document|paiement/.test(text);
  if (statsIntent) {
    const stats = await getPlatformStats(user);
    const ans = answerFromStats(text, stats);
    if (ans) {
      return reply(ans, ['Statistiques globales', "Recettes et taux d'encaissement", 'Réservations en pourcentage']);
    }
  }

  if (/disponib|vehicule|voiture/.test(text) && (/demain|aujourd|week|semaine|date|quand/.test(text) || /disponib/.test(text))) {
    const start = `${addDaysStr(todayStr(), 1)} 08:00:00`;
    const end = `${addDaysStr(todayStr(), 1)} 18:00:00`;
    const rec = await recommendVehicles({ start_at: start, end_at: end, passengers: 4 });
    if (!rec.total_available) return reply("D’après l’analyse actuelle, aucun véhicule n’est disponible sur ce créneau type (demain 08:00–18:00). Essayez une autre période.", ['Voir les réservations', 'Créer une demande']);
    const top = rec.recommendations.slice(0, 3).map((r) => `${r.label}`).join(', ');
    return reply(`${rec.total_available} véhicule(s) semblent disponibles demain (08:00–18:00). Suggestions : ${top}.`, ['Créer une réservation', 'Voir les véhicules']);
  }

  if (/reservation|demande|mission/.test(text) && /(mes|mon|a venir|avenir|en cours|attente)/.test(text) && !/combien|nombre|total|pourcent|stat/.test(text)) {
    const mine = { $or: [{ user_id: user.id }, { driver_id: user.driver_id ?? 0 }] };
    const rows = await Reservation.find(mine).sort({ start_at: -1 }).limit(5).lean();
    if (!rows.length) return reply("Vous n’avez aucune réservation enregistrée pour le moment.", ['Créer une réservation']);
    const pending = rows.filter((r) => r.status === 'pending').length;
    const upcoming = rows.filter((r) => ['validated', 'in_progress'].includes(r.status) && r.end_at >= now).length;
    return reply(`Vous avez ${rows.length} réservation(s) récente(s) : ${upcoming} à venir/en cours, ${pending} en attente. Consultez l’onglet Réservations pour le détail.`, ['Ouvrir Réservations']);
  }

  if (/alerte|maintenance|entretien|assurance|controle|permis|expiration/.test(text) && !/combien|nombre|total|stat/.test(text)) {
    if (!isStaff) return reply("Les alertes de flotte détaillées sont réservées au personnel. Si vous avez un souci véhicule, contactez le gestionnaire.", []);
    const vehicles = await Vehicle.find().lean();
    const drivers = await Driver.find().lean();
    const soon = addDaysStr(todayStr(), 30);
    const vRisk = vehicles.filter((v) => (v.insurance_expiry && v.insurance_expiry <= soon) || (v.technical_inspection_expiry && v.technical_inspection_expiry <= soon)).length;
    const dRisk = drivers.filter((d) => d.license_expiry && d.license_expiry <= soon).length;
    return reply(`Analyse des échéances (30 jours) : ${vRisk} véhicule(s) et ${dRisk} conducteur(s) concerné(s). Consultez le tableau de bord pour le détail.`, ['Voir le tableau de bord', 'Santé de la flotte']);
  }

  if (/comment|creer|reserver|demande de reservation|nouvelle reservation/.test(text)) {
    return reply("Pour créer une réservation : allez dans Réservations → Nouvelle réservation, indiquez les dates, destination, motif et passagers. Le système vous proposera les véhicules disponibles et une recommandation intelligente.", ['Créer une réservation']);
  }

  const rag = await retrieveContext(message, { limit: 4 });
  if (rag.context) {
    const grounded = composeRagAnswer(message, rag.context, rag.sources, rag.matches || []);
    if (grounded) {
      return reply(grounded, ['Poser une autre question'], { sources: rag.sources, rag: true });
    }
  }

  const stats = await getPlatformStats(user);
  const fallback = answerFromStats(text || 'statistiques globales', stats);
  if (fallback) return reply(fallback, ['Statistiques globales', "Recettes et taux d'encaissement", 'Réservations en pourcentage']);

  return reply("Je peux répondre sur les données de la plateforme (réservations, factures, recettes, véhicules, conducteurs, contrats, maintenances) avec chiffres et pourcentages, faire de la maintenance prédictive, prévoir la demande, et répondre à partir des documents importés. Précisez votre question.", ['Statistiques globales', 'Santé de la flotte', 'Prévisions de demande']);
}
