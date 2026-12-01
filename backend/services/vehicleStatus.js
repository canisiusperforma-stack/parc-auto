import { Reservation } from '../models/index.js';
import { nowSql } from '../utils/validate.js';

export function displayStatusOf(vehicleStatus, hasCurrentReservation) {
  if (vehicleStatus === 'available' && hasCurrentReservation) return 'reserved';
  return vehicleStatus;
}

export async function withDisplayStatus(vehicles, at = nowSql()) {
  const list = vehicles.map((v) => (v.toObject ? v.toObject() : { ...v }));
  const availIds = list.filter((v) => v.status === 'available').map((v) => v.id);
  let reserved = new Set();
  if (availIds.length) {
    const rows = await Reservation.find({
      vehicle_id: { $in: availIds },
      status: 'validated',
      start_at: { $lte: at },
      end_at: { $gt: at },
    }, { vehicle_id: 1 }).lean();
    reserved = new Set(rows.map((r) => r.vehicle_id));
  }
  return list.map((v) => ({ ...v, display_status: displayStatusOf(v.status, reserved.has(v.id)) }));
}

// Conservé pour compatibilité d'import, non utilisé en MongoDB.
export const DISPLAY_STATUS_SQL = null;