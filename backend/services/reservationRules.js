import { badRequest, conflict } from '../utils/httpError.js';
import { Vehicle, Driver } from '../models/index.js';
import { vehicleConflict, driverConflict } from './availability.js';

const period = (c) => `du ${c.start_at.slice(0, 16)} au ${c.end_at.slice(0, 16)}`;

export async function assertVehicleBookable(conn, vehicleId, { start_at, end_at, passengers }, excludeId) {
  const session = conn?.session || null;
  const q = Vehicle.findOne({ id: Number(vehicleId) }).lean();
  if (session) q.session(session);
  const vehicle = await q;
  if (!vehicle) throw badRequest('Véhicule introuvable');
  if (vehicle.status === 'maintenance') throw conflict('Ce véhicule est en maintenance');
  if (vehicle.status === 'out_of_service') throw conflict('Ce véhicule est hors service');
  if (passengers > vehicle.seats) {
    throw badRequest(`Ce véhicule n'a que ${vehicle.seats} places pour ${passengers} passagers`);
  }
  const clash = await vehicleConflict(conn, vehicleId, start_at, end_at, excludeId, session);
  if (clash) throw conflict(`Ce véhicule est déjà réservé ${period(clash)}`);
  return vehicle;
}

export async function assertDriverAvailable(conn, driverId, { start_at, end_at }, excludeId) {
  const session = conn?.session || null;
  const q = Driver.findOne({ id: Number(driverId) }).lean();
  if (session) q.session(session);
  const driver = await q;
  if (!driver) throw badRequest('Conducteur introuvable');
  if (driver.status === 'unavailable') throw conflict('Ce conducteur est indisponible');
  // Une date absente signifie « permis à compléter » : on ne bloque pas l'affectation.
  if (driver.license_expiry && driver.license_expiry < end_at.slice(0, 10)) {
    throw conflict(`Le permis de ce conducteur expire le ${driver.license_expiry}, avant la fin de la mission`);
  }
  const clash = await driverConflict(conn, driverId, start_at, end_at, excludeId, session);
  if (clash) throw conflict(`Ce conducteur est déjà affecté ${period(clash)}`);
  return driver;
}