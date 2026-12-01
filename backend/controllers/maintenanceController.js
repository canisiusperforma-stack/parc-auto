import { VehicleMaintenance, Vehicle, Reservation } from '../models/index.js';
import { conflict, notFound } from '../utils/httpError.js';
import { parseBody, str, int, num, date, bool, enumOf } from '../utils/validate.js';
import { insertRow, updateRow, withTransaction } from '../utils/sql.js';

export const MAINTENANCE_TYPES = ['vidange', 'pneus', 'freinage', 'batterie', 'revision', 'reparation', 'controle_technique'];

const schema = {
  vehicle_id: int({ required: true, min: 1 }),
  type: enumOf(MAINTENANCE_TYPES, { required: true }),
  maintenance_date: date({ required: true }),
  mileage: int({ min: 0 }),
  description: str({ max: 5000 }),
  cost: num({ min: 0, notNull: true }),
  garage: str({ max: 120 }),
  next_date: date(),
  next_mileage: int({ min: 0 }),
};

async function toRow(m) {
  if (!m) return null;
  const v = await Vehicle.findOne({ id: m.vehicle_id }, { registration: 1, brand: 1, model: 1 }).lean();
  return { ...m, registration: v?.registration ?? null, brand: v?.brand ?? null, model: v?.model ?? null };
}

export async function list(req, res) {
  const filter = {};
  if (req.query.vehicle_id) filter.vehicle_id = Number(req.query.vehicle_id);
  if (req.query.type) filter.type = String(req.query.type);
  const rows = await VehicleMaintenance.find(filter).sort({ maintenance_date: -1, id: -1 }).lean();
  res.json(await Promise.all(rows.map(toRow)));
}

export async function getOne(req, res) {
  const row = await VehicleMaintenance.findOne({ id: Number(req.params.id) }).lean();
  if (!row) throw notFound('Entretien introuvable');
  res.json(await toRow(row));
}

export async function create(req, res) {
  const { put_in_maintenance, ...data } = parseBody(req.body, { ...schema, put_in_maintenance: bool() });

  const id = await withTransaction(null, async (conn) => {
    const session = conn.session;
    const vq = Vehicle.findOne({ id: data.vehicle_id });
    if (session) vq.session(session);
    const vehicle = await vq;
    if (!vehicle) throw notFound('Véhicule introuvable');
    if (put_in_maintenance) {
      if (vehicle.status === 'in_mission') {
        throw conflict('Ce véhicule est en mission : terminez la mission avant de le mettre en maintenance');
      }
      const blocking = await Reservation.exists({
        vehicle_id: data.vehicle_id,
        status: { $in: ['validated', 'in_progress'] },
      }).session(session || null);
      if (blocking) {
        throw conflict('Ce véhicule a des réservations validées/en cours : impossible de le mettre en maintenance maintenant');
      }
    }

    const newId = await insertRow(VehicleMaintenance, { ...data, created_by: req.user.id, created_at: new Date().toISOString() }, session);
    const updates = {};
    if (data.mileage != null && data.mileage > (vehicle.mileage || 0)) updates.mileage = data.mileage;
    if (put_in_maintenance) updates.status = 'maintenance';
    if (Object.keys(updates).length) {
      updates.updated_at = new Date().toISOString();
      const uq = Vehicle.updateOne({ id: data.vehicle_id }, { $set: updates });
      if (session) uq.session(session);
      await uq;
    }
    return newId;
  });

  const row = await VehicleMaintenance.findOne({ id }).lean();
  res.status(201).json(await toRow(row));
}

export async function update(req, res) {
  const exists = await VehicleMaintenance.findOne({ id: Number(req.params.id) }).lean();
  if (!exists) throw notFound('Entretien introuvable');
  await updateRow(VehicleMaintenance, req.params.id, parseBody(req.body, schema, { partial: true }));
  const row = await VehicleMaintenance.findOne({ id: Number(req.params.id) }).lean();
  res.json(await toRow(row));
}

export async function remove(req, res) {
  const result = await VehicleMaintenance.deleteOne({ id: Number(req.params.id) });
  if (!result.deletedCount) throw notFound('Entretien introuvable');
  res.status(204).end();
}