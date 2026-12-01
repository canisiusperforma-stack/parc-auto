import { Reservation } from '../models/index.js';

const BLOCKING = ['validated', 'in_progress'];

export async function vehicleConflict(_db, vehicleId, start, end, excludeId, session = null) {
  const q = Reservation.findOne({
    vehicle_id: Number(vehicleId),
    status: { $in: BLOCKING },
    start_at: { $lt: end },
    end_at: { $gt: start },
    ...(excludeId ? { id: { $ne: Number(excludeId) } } : {}),
  }, { id: 1, start_at: 1, end_at: 1 }).lean();
  if (session) q.session(session);
  return q;
}

export async function driverConflict(_db, driverId, start, end, excludeId, session = null) {
  const q = Reservation.findOne({
    driver_id: Number(driverId),
    status: { $in: BLOCKING },
    start_at: { $lt: end },
    end_at: { $gt: start },
    ...(excludeId ? { id: { $ne: Number(excludeId) } } : {}),
  }, { id: 1, start_at: 1, end_at: 1 }).lean();
  if (session) q.session(session);
  return q;
}

export const VEHICLE_FREE_SQL = null;
export const DRIVER_FREE_SQL = null;