import { VehicleCategory, Vehicle } from '../models/index.js';
import { notFound } from '../utils/httpError.js';
import { parseBody, str } from '../utils/validate.js';
import { insertRow, updateRow } from '../utils/sql.js';

const schema = { name: str({ required: true, max: 80 }), description: str({ max: 255 }) };

async function withCount(cat) {
  if (!cat) return null;
  const vehicle_count = await Vehicle.countDocuments({ category_id: cat.id });
  return { ...cat, vehicle_count };
}

export async function list(_req, res) {
  const rows = await VehicleCategory.find().sort({ name: 1 }).lean();
  const result = await Promise.all(rows.map(withCount));
  res.json(result);
}

export async function create(req, res) {
  const id = await insertRow(VehicleCategory, parseBody(req.body, schema));
  const row = await VehicleCategory.findOne({ id }).lean();
  res.status(201).json(await withCount(row));
}

export async function update(req, res) {
  const affected = await updateRow(VehicleCategory, req.params.id, parseBody(req.body, schema, { partial: true }));
  if (!affected) throw notFound('Catégorie introuvable');
  const row = await VehicleCategory.findOne({ id: Number(req.params.id) }).lean();
  res.json(await withCount(row));
}

export async function remove(req, res) {
  const id = Number(req.params.id);
  const result = await VehicleCategory.deleteOne({ id });
  if (!result.deletedCount) throw notFound('Catégorie introuvable');
  await Vehicle.updateMany({ category_id: id }, { $set: { category_id: null } });
  res.status(204).end();
}