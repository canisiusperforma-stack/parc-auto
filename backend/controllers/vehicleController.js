import { Vehicle, VehicleCategory, Reservation, VehicleMaintenance } from '../models/index.js';
import { badRequest, conflict, notFound } from '../utils/httpError.js';
import { parseBody, str, int, num, date, datetime, enumOf } from '../utils/validate.js';
import { insertRow, updateRow, likeRegex } from '../utils/sql.js';
import { vehicleConflict } from '../services/availability.js';
import { withDisplayStatus } from '../services/vehicleStatus.js';

const schema = {
  category_id: int({ min: 1 }),
  registration: str({ required: true, max: 20 }),
  brand: str({ required: true, max: 60 }),
  model: str({ required: true, max: 60 }),
  year: int({ min: 1950, max: 2100 }),
  color: str({ max: 40 }),
  fuel_type: enumOf(['diesel', 'essence', 'hybride', 'electrique'], { notNull: true }),
  transmission: enumOf(['manuelle', 'automatique'], { notNull: true }),
  seats: int({ min: 1, max: 100, notNull: true }),
  mileage: int({ min: 0, notNull: true }),
  daily_rate: num({ min: 0, notNull: true }),
  first_registration_date: date(),
  insurance_company: str({ max: 100 }),
  insurance_expiry: date(),
  technical_inspection_expiry: date(),
  status: enumOf(['available', 'in_mission', 'maintenance', 'out_of_service'], { notNull: true }),
  photo: str({ max: 255 }),
  description: str({ max: 5000 }),
};

async function toRow(v) {
  if (!v) return null;
  const cat = v.category_id ? await VehicleCategory.findOne({ id: v.category_id }).lean() : null;
  return { ...v, category_name: cat?.name ?? null };
}

export async function list(req, res) {
  const { q, category_id, brand, fuel_type, status } = req.query;
  const filter = {};
  if (q) {
    const rx = likeRegex(q);
    filter.$or = [{ registration: rx }, { brand: rx }, { model: rx }];
  }
  if (category_id) filter.category_id = Number(category_id);
  if (brand) filter.brand = String(brand);
  if (fuel_type) filter.fuel_type = String(fuel_type);

  const rows = await Vehicle.find(filter).sort({ brand: 1, model: 1, registration: 1 }).lean();
  let enriched = await Promise.all(rows.map(toRow));
  enriched = await withDisplayStatus(enriched);
  if (status) enriched = enriched.filter((v) => v.display_status === String(status));
  res.json(enriched);
}

export async function available(req, res) {
  const { start_at, end_at } = parseBody(req.query, {
    start_at: datetime({ required: true }),
    end_at: datetime({ required: true }),
  });
  if (end_at <= start_at) throw badRequest('La date de retour doit suivre la date de départ');

  const filter = { status: { $nin: ['maintenance', 'out_of_service'] } };
  if (req.query.seats) filter.seats = { $gte: Number(req.query.seats) };
  if (req.query.category_id) filter.category_id = Number(req.query.category_id);

  const rows = await Vehicle.find(filter).sort({ brand: 1, model: 1 }).lean();
  const free = [];
  for (const v of rows) {
    const clash = await vehicleConflict(null, v.id, start_at, end_at);
    if (!clash) free.push(v);
  }
  const enriched = await Promise.all(free.map(toRow));
  res.json(await withDisplayStatus(enriched));
}

export async function getOne(req, res) {
  const row = await Vehicle.findOne({ id: Number(req.params.id) }).lean();
  if (!row) throw notFound('Véhicule introuvable');
  const [enriched] = await withDisplayStatus([await toRow(row)]);
  res.json(enriched);
}

export async function history(req, res) {
  const id = Number(req.params.id);
  const exists = await Vehicle.findOne({ id }).lean();
  if (!exists) throw notFound('Véhicule introuvable');

  const reservations = await Reservation.find({
    vehicle_id: id,
    status: { $in: ['validated', 'in_progress', 'completed'] },
  }).lean();
  const maintenance = await VehicleMaintenance.find({ vehicle_id: id }).lean();

  // need requester names
  const { User } = await import('../models/index.js');
  const userIds = [...new Set(reservations.map((r) => r.user_id))];
  const users = await User.find({ id: { $in: userIds } }, { id: 1, first_name: 1, last_name: 1 }).lean();
  const byId = Object.fromEntries(users.map((u) => [u.id, `${u.first_name} ${u.last_name}`]));

  const events = [
    ...reservations.map((r) => ({
      kind: 'reservation',
      id: r.id,
      at: r.start_at,
      end_at: r.end_at,
      destination: r.destination,
      status: r.status,
      mileage_start: r.mileage_start,
      mileage_end: r.mileage_end,
      requester: byId[r.user_id] || null,
    })),
    ...maintenance.map((m) => ({
      kind: 'maintenance',
      id: m.id,
      at: m.maintenance_date,
      type: m.type,
      description: m.description,
      cost: m.cost,
      garage: m.garage,
      mileage: m.mileage,
    })),
  ].sort((a, b) => String(b.at).localeCompare(String(a.at)));
  res.json(events);
}

export async function create(req, res) {
  const data = parseBody(req.body, schema);
  const id = await insertRow(Vehicle, { ...data, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
  res.status(201).json(await getOneById(id));
}

async function getOneById(id) {
  const row = await Vehicle.findOne({ id: Number(id) }).lean();
  const [enriched] = await withDisplayStatus([await toRow(row)]);
  return enriched;
}

export async function update(req, res) {
  const id = Number(req.params.id);
  const data = parseBody(req.body, schema, { partial: true });
  const current = await Vehicle.findOne({ id }).lean();
  if (!current) throw notFound('Véhicule introuvable');

  if (data.status !== undefined) {
    const hasInProgress = await Reservation.exists({ vehicle_id: id, status: 'in_progress' });
    if (hasInProgress) {
      throw conflict("Impossible de modifier le statut d'un véhicule actuellement en mission");
    }
    if (data.status === 'in_mission') {
      throw badRequest("Le statut 'en mission' est géré automatiquement lors du démarrage d'une réservation");
    }
    if (['maintenance', 'out_of_service'].includes(data.status)) {
      const blocking = await Reservation.exists({
        vehicle_id: id,
        status: { $in: ['validated', 'in_progress'] },
      });
      if (blocking) throw conflict('Ce véhicule a des réservations validées/en cours : annulez ou terminez-les avant de le rendre indisponible');
    }
  }

  data.updated_at = new Date().toISOString();
  await updateRow(Vehicle, id, data);
  res.json(await getOneById(id));
}

export async function remove(req, res) {
  const id = Number(req.params.id);
  const exists = await Vehicle.findOne({ id }).lean();
  if (!exists) throw notFound('Véhicule introuvable');
  const refs = await Reservation.countDocuments({ vehicle_id: id });
  if (refs > 0) throw conflict('Impossible de supprimer un véhicule lié à des réservations (historique). Marquez-le hors service si nécessaire.');
  await Vehicle.deleteOne({ id });
  res.status(204).end();
}