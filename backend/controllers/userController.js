import bcrypt from 'bcryptjs';
import { User, Role, Driver } from '../models/index.js';
import { badRequest, notFound } from '../utils/httpError.js';
import { parseBody, str, email, bool, enumOf } from '../utils/validate.js';
import { insertRow, updateRow } from '../utils/sql.js';
import { ensureDriverProfile } from '../services/driverProfiles.js';

const schema = {
  first_name: str({ required: true, max: 80 }),
  last_name: str({ required: true, max: 80 }),
  email: email({ required: true }),
  phone: str({ max: 30 }),
  role: enumOf(['admin', 'manager', 'user', 'driver'], { required: true }),
  active: bool({ notNull: true }),
};
const passwordRule = { password: str({ min: 8, max: 72 }) };

async function roleId(name) {
  const r = await Role.findOne({ name }).lean();
  return r?.id;
}

async function toRow(user) {
  if (!user) return null;
  const role = await Role.findOne({ id: user.role_id }).lean();
  return {
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    phone: user.phone ?? null,
    active: user.active ?? 1,
    email_verified: user.email_verified ?? 1,
    created_at: user.created_at,
    updated_at: user.updated_at,
    role: role?.name,
  };
}

export async function list(_req, res) {
  const rows = await User.find().sort({ last_name: 1, first_name: 1 }).lean();
  res.json(await Promise.all(rows.map(toRow)));
}

export async function getOne(req, res) {
  const row = await User.findOne({ id: Number(req.params.id) }).lean();
  if (!row) throw notFound('Utilisateur introuvable');
  res.json(await toRow(row));
}

export async function create(req, res) {
  const data = parseBody(req.body, { ...schema, ...passwordRule });
  if (!data.password) throw badRequest('password est obligatoire');

  const exists = await User.findOne({ email: data.email }).lean();
  if (exists) throw badRequest('Un compte avec cet email existe déjà');

  const { role, password, ...fields } = data;
  const role_id = await roleId(role);
  const id = await insertRow(User, {
    ...fields,
    role_id,
    password_hash: await bcrypt.hash(password, 10),
    email_verified: 1,
    verification_code: null,
    verification_expires_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  // Un compte « driver » est immédiatement visible dans la liste des conducteurs
  // et affectable : on lui crée son profil conducteur dans la foulée.
  if (role === 'driver') await ensureDriverProfile({ ...fields, id, role_id });
  const row = await User.findOne({ id }).lean();
  res.status(201).json(await toRow(row));
}

export async function update(req, res) {
  const id = Number(req.params.id);
  const data = parseBody(req.body, { ...schema, ...passwordRule }, { partial: true });
  const { role, password, ...fields } = data;

  if (id === req.user.id && ((role && role !== 'admin') || fields.active === 0)) {
    throw badRequest('Vous ne pouvez pas retirer vos propres droits ni désactiver votre compte');
  }
  if (role) fields.role_id = await roleId(role);
  if (password) fields.password_hash = await bcrypt.hash(password, 10);
  fields.updated_at = new Date().toISOString();

  const previous = await User.findOne({ id }, { role_id: 1 }).lean();
  const affected = await updateRow(User, id, fields);
  if (!affected) throw notFound('Utilisateur introuvable');
  // Passer un compte au rôle conducteur doit aussi le faire apparaître dans les conducteurs.
  if (role === 'driver') {
    await ensureDriverProfile({ ...fields, id, role_id: fields.role_id });
  } else if (role && previous) {
    // Retirer le rôle conducteur : on détache le profil (conservé pour l'historique)
    // pour ne plus donner l'accès aux missions ni recevoir leurs notifications.
    await Driver.updateMany({ user_id: id }, { $set: { user_id: null, updated_at: new Date().toISOString() } });
  }
  const row = await User.findOne({ id }).lean();
  res.json(await toRow(row));
}

export async function remove(req, res) {
  const id = Number(req.params.id);
  if (id === req.user.id) throw badRequest('Vous ne pouvez pas supprimer votre propre compte');
  // Évite de laisser un profil conducteur orphelin pointant sur ce compte.
  await Driver.updateMany({ user_id: id }, { $set: { user_id: null, updated_at: new Date().toISOString() } });
  const result = await User.deleteOne({ id });
  if (!result.deletedCount) throw notFound('Utilisateur introuvable');
  res.status(204).end();
}