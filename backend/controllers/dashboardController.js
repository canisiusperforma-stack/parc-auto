import { Vehicle, Reservation, Driver, VehicleMaintenance } from '../models/index.js';
import { STAFF } from '../middlewares/auth.js';
import { withDisplayStatus } from '../services/vehicleStatus.js';

const ALERT_DAYS = 30;

const RESERVATION_STATUSES = ['pending', 'validated', 'rejected', 'cancelled', 'in_progress', 'completed'];
const VEHICLE_STATUSES = ['available', 'reserved', 'in_mission', 'maintenance', 'out_of_service'];

const countBy = (rows, keys) => {
  const out = Object.fromEntries(keys.map((k) => [k, 0]));
  let total = 0;
  for (const { k, n } of rows) {
    if (out[k] !== undefined) out[k] = n;
    total += n;
  }
  return { ...out, total };
};

const fmtDate = (d) => d.toISOString().slice(0, 10);
const addDays = (dateStr, days) => {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return fmtDate(d);
};

async function upcomingRows(filter) {
  const rows = await Reservation.find(filter).sort({ start_at: 1 }).limit(5).lean();
  const userIds = [...new Set(rows.map((r) => r.user_id))];
  const vehicleIds = [...new Set(rows.map((r) => r.vehicle_id).filter(Boolean))];
  const { User } = await import('../models/index.js');
  const users = await User.find({ id: { $in: userIds } }, { id: 1, first_name: 1, last_name: 1 }).lean();
  const vehicles = await Vehicle.find({ id: { $in: vehicleIds } }, { id: 1, registration: 1, brand: 1, model: 1 }).lean();
  const um = Object.fromEntries(users.map((u) => [u.id, `${u.first_name} ${u.last_name}`]));
  const vm = Object.fromEntries(vehicles.map((v) => [v.id, v]));
  return rows.map((r) => {
    const v = vm[r.vehicle_id] || {};
    return {
      id: r.id, start_at: r.start_at, end_at: r.end_at, destination: r.destination, status: r.status,
      requester_name: um[r.user_id] || null, registration: v.registration ?? null, brand: v.brand ?? null, model: v.model ?? null,
    };
  });
}

async function fleetAlerts() {
  const today = fmtDate(new Date());
  const soon = addDays(today, ALERT_DAYS);
  const severity = (d) => (d < today ? 'expired' : 'soon');

  const vehicles = await Vehicle.find({
    $or: [
      { insurance_expiry: { $ne: null, $lte: soon } },
      { technical_inspection_expiry: { $ne: null, $lte: soon } },
    ],
  }).lean();

  const alerts = [];
  for (const v of vehicles) {
    if (v.insurance_expiry && v.insurance_expiry <= soon) {
      alerts.push({ id: v.id, registration: v.registration, brand: v.brand, model: v.model, type: 'insurance', due_date: v.insurance_expiry, severity: severity(v.insurance_expiry) });
    }
    if (v.technical_inspection_expiry && v.technical_inspection_expiry <= soon) {
      alerts.push({ id: v.id, registration: v.registration, brand: v.brand, model: v.model, type: 'technical_inspection', due_date: v.technical_inspection_expiry, severity: severity(v.technical_inspection_expiry) });
    }
  }

  const drivers = await Driver.find({ license_expiry: { $ne: null, $lte: soon } }).lean();
  for (const d of drivers) {
    alerts.push({ id: d.id, label: `${d.first_name} ${d.last_name}`, type: 'driver_license', due_date: d.license_expiry, severity: severity(d.license_expiry) });
  }

  const maints = await VehicleMaintenance.find({ next_date: { $ne: null } }).sort({ maintenance_date: -1, id: -1 }).lean();
  const latestByKey = new Map();
  for (const m of maints) {
    const key = `${m.vehicle_id}:${m.type}`;
    if (!latestByKey.has(key)) latestByKey.set(key, m);
  }
  const dueMaints = [...latestByKey.values()].filter((m) => m.next_date <= soon);
  const vehIds = [...new Set(dueMaints.map((m) => m.vehicle_id))];
  const vrows = await Vehicle.find({ id: { $in: vehIds } }, { id: 1, registration: 1, brand: 1, model: 1 }).lean();
  const vmap = Object.fromEntries(vrows.map((v) => [v.id, v]));
  for (const m of dueMaints) {
    const v = vmap[m.vehicle_id] || {};
    alerts.push({ id: m.vehicle_id, registration: v.registration, brand: v.brand, model: v.model, type: 'maintenance_due', detail: m.type, due_date: m.next_date, severity: severity(m.next_date) });
  }

  return alerts.sort((a, b) => String(a.due_date).localeCompare(String(b.due_date)));
}

export async function stats(req, res) {
  if (STAFF.includes(req.user.role)) {
    const vehicles = await Vehicle.find().lean();
    const withStatus = await withDisplayStatus(vehicles);
    const vCounts = VEHICLE_STATUSES.map((s) => ({ k: s, n: 0 }));
    const vMap = Object.fromEntries(vCounts.map((x) => [x.k, x]));
    for (const v of withStatus) vMap[v.display_status].n++;

    const rAgg = await Reservation.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]);
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const upcoming = await upcomingRows({ status: { $in: ['validated', 'in_progress'] }, end_at: { $gte: now } });

    return res.json({
      scope: 'fleet',
      vehicles: countBy(vCounts, VEHICLE_STATUSES),
      reservations: countBy(rAgg.map((r) => ({ k: r._id, n: r.n })), RESERVATION_STATUSES),
      upcoming,
      alerts: await fleetAlerts(),
    });
  }

  const mine = { $or: [{ user_id: req.user.id }, { driver_id: req.user.driver_id ?? 0 }] };
  const rAgg = await Reservation.aggregate([{ $match: mine }, { $group: { _id: '$status', n: { $sum: 1 } } }]);
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const upcoming = await upcomingRows({ ...mine, status: { $in: ['pending', 'validated', 'in_progress'] }, end_at: { $gte: now } });
  res.json({ scope: 'personal', reservations: countBy(rAgg.map((r) => ({ k: r._id, n: r.n })), RESERVATION_STATUSES), upcoming });
}