import { Reservation, User, Vehicle, Driver, Invoice, Contract, VehicleMileage } from '../models/index.js';
import { STAFF } from '../middlewares/auth.js';
import { badRequest, conflict, forbidden, notFound } from '../utils/httpError.js';
import { parseBody, str, int, bool, datetime, nowSql } from '../utils/validate.js';
import { insertRow, updateRow, withTransaction } from '../utils/sql.js';
import { assertVehicleBookable, assertDriverAvailable } from '../services/reservationRules.js';
import { createContractIfMissing } from '../services/billing.js';
import * as automation from '../services/automation.js';

const requestSchema = {
  vehicle_id: int({ min: 1 }),
  driver_requested: bool({ notNull: true }),
  start_at: datetime({ required: true }),
  end_at: datetime({ required: true }),
  destination: str({ required: true, max: 150 }),
  purpose: str({ required: true, max: 255 }),
  passengers: int({ min: 1, max: 100, notNull: true }),
};

const isStaff = (user) => STAFF.includes(user.role);
const isOwner = (user, r) => r.user_id === user.id;
const isAssignedDriver = (user, r) => user.driver_id != null && r.driver_id === user.driver_id;

async function enrich(r) {
  if (!r) return null;
  const [u, v, d, inv, ct] = await Promise.all([
    User.findOne({ id: r.user_id }, { first_name: 1, last_name: 1, email: 1 }).lean(),
    r.vehicle_id ? Vehicle.findOne({ id: r.vehicle_id }, { registration: 1, brand: 1, model: 1 }).lean() : null,
    r.driver_id ? Driver.findOne({ id: r.driver_id }, { first_name: 1, last_name: 1 }).lean() : null,
    Invoice.findOne({ reservation_id: r.id }, { id: 1, status: 1 }).lean(),
    Contract.findOne({ reservation_id: r.id }, { id: 1 }).lean(),
  ]);
  return {
    ...r,
    requester_name: u ? `${u.first_name} ${u.last_name}` : null,
    requester_email: u?.email ?? null,
    registration: v?.registration ?? null,
    brand: v?.brand ?? null,
    model: v?.model ?? null,
    driver_name: d ? `${d.first_name} ${d.last_name}` : null,
    invoice_id: inv?.id ?? null,
    invoice_status: inv?.status ?? null,
    contract_id: ct?.id ?? null,
  };
}

async function load(id, user) {
  const r = await Reservation.findOne({ id: Number(id) }).lean();
  if (!r || !(isStaff(user) || isOwner(user, r) || isAssignedDriver(user, r))) {
    throw notFound('Réservation introuvable');
  }
  return enrich(r);
}

function assertPeriod({ start_at, end_at }) {
  if (end_at <= start_at) throw badRequest('La date de retour doit être postérieure à la date de départ');
}

export async function list(req, res) {
  const { status, vehicle_id, from, to } = req.query;
  const filter = {};
  if (!isStaff(req.user)) {
    filter.$or = [{ user_id: req.user.id }, { driver_id: req.user.driver_id ?? 0 }];
  }
  if (status) filter.status = String(status);
  if (vehicle_id) filter.vehicle_id = Number(vehicle_id);
  if (from || to) {
    // overlap with requested window: start_at <= toEnd AND end_at >= fromStart
    if (to) filter.start_at = { ...(filter.start_at || {}), $lte: `${String(to).slice(0, 10)} 23:59:59` };
    if (from) filter.end_at = { ...(filter.end_at || {}), $gte: `${String(from).slice(0, 10)} 00:00:00` };
  }
  const rows = await Reservation.find(filter).sort({ start_at: -1 }).lean();
  res.json(await Promise.all(rows.map(enrich)));
}

export async function getOne(req, res) {
  res.json(await load(req.params.id, req.user));
}

export async function create(req, res) {
  const data = parseBody(req.body, requestSchema);
  assertPeriod(data);
  if (data.start_at < nowSql()) throw badRequest('La date de départ ne peut pas être dans le passé');
  data.passengers ??= 1;

  if (data.vehicle_id) await assertVehicleBookable({}, data.vehicle_id, data);

  const now = new Date().toISOString();
  const id = await insertRow(Reservation, { ...data, user_id: req.user.id, status: 'pending', created_at: now, updated_at: now });
  const created = await load(id, req.user);
  res.status(201).json(created);
  void automation.onReservationCreated(id);
}

export async function update(req, res) {
  const current = await load(req.params.id, req.user);
  if (!isStaff(req.user) && !isOwner(req.user, current)) throw forbidden();
  if (current.status !== 'pending') throw conflict('Seule une demande en attente peut être modifiée');

  const changes = parseBody(req.body, requestSchema, { partial: true });
  const merged = { ...current, ...changes };
  assertPeriod(merged);
  if (merged.start_at < nowSql()) throw badRequest('La date de départ ne peut pas être dans le passé');
  if (merged.vehicle_id) await assertVehicleBookable({}, merged.vehicle_id, merged, current.id);

  changes.updated_at = new Date().toISOString();
  await updateRow(Reservation, current.id, changes);
  res.json(await load(current.id, req.user));
}

export async function validate(req, res) {
  const { vehicle_id, driver_id } = parseBody(req.body, { vehicle_id: int({ min: 1 }), driver_id: int({ min: 1 }) });

  let assignedDriverId = null;
  await withTransaction(null, async (conn) => {
    const session = conn.session;
    const resDoc = await Reservation.findOne({ id: Number(req.params.id) }).session(session || null);
    if (!resDoc) throw notFound('Réservation introuvable');
    if (resDoc.status !== 'pending') throw conflict('Seule une demande en attente peut être validée');

    const vId = vehicle_id ?? resDoc.vehicle_id;
    const dId = driver_id ?? resDoc.driver_id;
    if (!vId) throw badRequest('Affectez un véhicule avant de valider');
    if (resDoc.driver_requested && !dId) throw badRequest("Un conducteur a été demandé : affectez-en un avant de valider");

    const period = { start_at: resDoc.start_at, end_at: resDoc.end_at, passengers: resDoc.passengers };
    await assertVehicleBookable(conn, vId, period, resDoc.id);
    if (dId) await assertDriverAvailable(conn, dId, period, resDoc.id);

    // Re-check conflicts right before writing to reduce race window (esp. without replica-set transactions)
    const { vehicleConflict, driverConflict } = await import('../services/availability.js');
    const vClash = await vehicleConflict(conn, vId, resDoc.start_at, resDoc.end_at, resDoc.id, session);
    if (vClash) throw conflict(`Ce véhicule est déjà réservé du ${vClash.start_at.slice(0, 16)} au ${vClash.end_at.slice(0, 16)}`);
    if (dId) {
      const dClash = await driverConflict(conn, dId, resDoc.start_at, resDoc.end_at, resDoc.id, session);
      if (dClash) throw conflict(`Ce conducteur est déjà affecté du ${dClash.start_at.slice(0, 16)} au ${dClash.end_at.slice(0, 16)}`);
    }

    await Reservation.updateOne({ id: resDoc.id, status: 'pending' }, {
      $set: { status: 'validated', vehicle_id: vId, driver_id: dId ?? null, decided_by: req.user.id, rejection_reason: null, updated_at: new Date().toISOString() },
    }, session ? { session } : {});
    await createContractIfMissing(conn, resDoc.id, req.user.id);
    if (dId && dId !== resDoc.driver_id) assignedDriverId = dId;
  });
  await automation.onReservationValidated(req.params.id, req.user.id);
  if (assignedDriverId) void automation.onDriverAssigned(req.params.id, req.user.id);
  res.json(await load(req.params.id, req.user));
}

export async function reject(req, res) {
  const { reason } = parseBody(req.body, { reason: str({ required: true, max: 255 }) });
  const result = await Reservation.updateOne(
    { id: Number(req.params.id), status: 'pending' },
    { $set: { status: 'rejected', rejection_reason: reason, decided_by: req.user.id, updated_at: new Date().toISOString() } },
  );
  if (!result.matchedCount) {
    await load(req.params.id, req.user);
    throw conflict('Seule une demande en attente peut être refusée');
  }
  res.json(await load(req.params.id, req.user));
  void automation.onReservationRejected(req.params.id, reason);
}

export async function cancel(req, res) {
  const r = await load(req.params.id, req.user);
  if (!isStaff(req.user) && !isOwner(req.user, r)) throw forbidden();
  if (!['pending', 'validated'].includes(r.status)) throw conflict("Cette réservation ne peut plus être annulée");

  await Reservation.updateOne({ id: r.id }, { $set: { status: 'cancelled', updated_at: new Date().toISOString() } });
  // cancel invoice only if no payments
  const { Payment } = await import('../models/index.js');
  const inv = await Invoice.findOne({ reservation_id: r.id }).lean();
  if (inv) {
    const paidCount = await Payment.countDocuments({ invoice_id: inv.id });
    if (paidCount === 0) await Invoice.updateOne({ id: inv.id }, { $set: { status: 'cancelled' } });
  }
  res.json(await load(r.id, req.user));
  void automation.onReservationCancelled(r.id);
}

export async function start(req, res) {
  await withTransaction(null, async (conn) => {
    const session = conn.session;
    const resDoc = await Reservation.findOne({ id: Number(req.params.id) }).session(session || null);
    if (!resDoc) throw notFound('Réservation introuvable');
    if (resDoc.status !== 'validated') throw conflict('Seule une réservation validée peut démarrer');

    const vehicle = await Vehicle.findOne({ id: resDoc.vehicle_id }).session(session || null);
    if (!vehicle) throw conflict("Le véhicule affecté est introuvable");
    if (vehicle.status !== 'available') throw conflict("Le véhicule n'est pas disponible (déjà en mission, en maintenance ou hors service)");
    if (resDoc.driver_id) {
      const driver = await Driver.findOne({ id: resDoc.driver_id }).session(session || null).lean();
      if (!driver) throw conflict("Le conducteur affecté est introuvable");
      if (driver.status === 'unavailable') throw conflict("Le conducteur affecté est indisponible");
    }

    await Reservation.updateOne({ id: resDoc.id }, { $set: { status: 'in_progress', mileage_start: vehicle.mileage, updated_at: new Date().toISOString() } }, session ? { session } : {});
    await Vehicle.updateOne({ id: vehicle.id }, { $set: { status: 'in_mission', updated_at: new Date().toISOString() } }, session ? { session } : {});
    if (resDoc.driver_id) {
      await Driver.updateOne({ id: resDoc.driver_id, status: { $ne: 'unavailable' } }, { $set: { status: 'on_mission', updated_at: new Date().toISOString() } }, session ? { session } : {});
    }
    await insertRow(VehicleMileage, { vehicle_id: vehicle.id, reservation_id: resDoc.id, mileage: vehicle.mileage, context: 'reservation_start', recorded_at: new Date().toISOString() }, session);
  });
  // On attend l'automatisation pour garantir l'envoi des emails aux parties prenantes
  // avant de répondre au client.
  await automation.onReservationStarted(req.params.id);
  res.json(await load(req.params.id, req.user));
}

export async function complete(req, res) {
  const { mileage_end } = parseBody(req.body, { mileage_end: int({ required: true, min: 0 }) });

  await withTransaction(null, async (conn) => {
    const session = conn.session;
    const resDoc = await Reservation.findOne({ id: Number(req.params.id) }).session(session || null);
    if (!resDoc) throw notFound('Réservation introuvable');
    if (resDoc.status !== 'in_progress') throw conflict('Seule une mission en cours peut être terminée');
    if (mileage_end < (resDoc.mileage_start ?? 0)) {
      throw badRequest(`Le kilométrage de retour ne peut pas être inférieur au départ (${resDoc.mileage_start} km)`);
    }

    await Reservation.updateOne({ id: resDoc.id }, { $set: { status: 'completed', mileage_end, updated_at: new Date().toISOString() } }, session ? { session } : {});
    const vehicle = await Vehicle.findOne({ id: resDoc.vehicle_id }).session(session || null);
    const vUpdates = { updated_at: new Date().toISOString() };
    if (mileage_end > (vehicle?.mileage || 0)) vUpdates.mileage = mileage_end;
    if (vehicle?.status === 'in_mission') vUpdates.status = 'available';
    await Vehicle.updateOne({ id: resDoc.vehicle_id }, { $set: vUpdates }, session ? { session } : {});
    if (resDoc.driver_id) {
      await Driver.updateOne({ id: resDoc.driver_id, status: 'on_mission' }, { $set: { status: 'available', updated_at: new Date().toISOString() } }, session ? { session } : {});
    }
    await insertRow(VehicleMileage, { vehicle_id: resDoc.vehicle_id, reservation_id: resDoc.id, mileage: mileage_end, context: 'reservation_end', recorded_at: new Date().toISOString() }, session);
  });
  // On attend l'automatisation pour garantir l'envoi des emails aux parties prenantes
  // avant de répondre au client.
  await automation.onReservationCompleted(req.params.id);
  res.json(await load(req.params.id, req.user));
}

export async function remove(req, res) {
  const r = await load(req.params.id, req.user);
  if (r.status === 'in_progress') throw conflict('Une mission en cours ne peut pas être supprimée');
  if (!isStaff(req.user)) {
    if (!isOwner(req.user, r)) throw forbidden();
    if (r.status !== 'pending') throw conflict("Seule une demande en attente peut être supprimée (sinon, annulez-la)");
  }
  const [invoice, contract] = await Promise.all([
    Invoice.findOne({ reservation_id: r.id }).lean(),
    Contract.findOne({ reservation_id: r.id }).lean(),
  ]);
  if (invoice || contract) {
    throw conflict('Impossible de supprimer une réservation ayant des documents (facture/contrat). Utilisez l’annulation si nécessaire.');
  }
  await Reservation.deleteOne({ id: r.id });
  res.status(204).end();
}