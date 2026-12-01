import { Driver, Reservation, Vehicle, User, Role } from '../models/index.js';
import { badRequest, conflict, notFound } from '../utils/httpError.js';
import { parseBody, str, int, date, datetime, email, enumOf } from '../utils/validate.js';
import { insertRow, updateRow, likeRegex } from '../utils/sql.js';
import { driverConflict } from '../services/availability.js';
import { ensureDriverProfile, ensureUserHasDriverRole, removeDriverRole } from '../services/driverProfiles.js';
import bcrypt from 'bcryptjs';

const schema = {
  user_id: int({ min: 1 }),
  first_name: str({ required: true, max: 80 }),
  last_name: str({ required: true, max: 80 }),
  phone: str({ max: 30 }),
  email: email(),
  address: str({ max: 255 }),
  license_number: str({ required: true, max: 40 }),
  license_category: str({ max: 10 }),
  license_expiry: date(),
  status: enumOf(['available', 'on_mission', 'unavailable'], { notNull: true }),
  hire_date: date(),
  password: str({ min: 8, max: 72 }),
};

const STATUS_DEFAULT = 'available';

function matches(driver, filter) {
  if (filter.status && driver.status !== filter.status) return false;
  if (filter.q) {
    const hay = [driver.first_name, driver.last_name, driver.license_number, driver.phone, driver.email]
      .filter(Boolean).join(' ');
    if (!filter.q.test(hay)) return false;
  }
  return true;
}

/** Profils conducteurs + comptes avec le rôle conducteur, dédupliqués par user_id. */
async function collectDrivers() {
  const role = await Role.findOne({ name: 'driver' }, { id: 1 }).lean();
  const roleId = role?.id ?? null;

  let profiles = await Driver.find().lean();
  const byUser = new Map();
  for (const p of profiles) {
    if (p.user_id != null) byUser.set(Number(p.user_id), p);
  }
  const extra = [];
  if (roleId != null) {
    const users = await User.find({ role_id: roleId }, { id: 1, first_name: 1, last_name: 1, email: 1, phone: 1, active: 1 }).lean();
    for (const u of users) {
      if (byUser.has(Number(u.id))) continue;
      // Garantit un vrai id de profil : l'id d'un compte n'est jamais envoyé
      // comme `driver_id` lors d'une affectation.
      const profile = await ensureDriverProfile(u);
      if (profile) extra.push(profile);
    }
  }
  profiles = [...profiles, ...extra];
  const list = profiles.map((p) => ({ ...p, has_user: p.user_id != null ? true : undefined }));
  // évite les doublons : un profil existe déjà pour ce user
  const seenUsers = new Set();
  return list.filter((d) => {
    if (d.user_id == null) return true;
    if (seenUsers.has(Number(d.user_id))) return false;
    seenUsers.add(Number(d.user_id));
    return true;
  });
}

export async function list(req, res) {
  const filter = {};
  if (req.query.q) filter.q = likeRegex(req.query.q);
  if (req.query.status) filter.status = String(req.query.status);
  const rows = (await collectDrivers()).filter((d) => matches(d, filter));
  rows.sort((a, b) => String(a.last_name || '').localeCompare(String(b.last_name || '')) || String(a.first_name || '').localeCompare(String(b.first_name || '')));
  res.json(rows);
}

export async function available(req, res) {
  const { start_at, end_at } = parseBody(req.query, {
    start_at: datetime({ required: true }),
    end_at: datetime({ required: true }),
  });
  if (end_at <= start_at) throw badRequest('La date de retour doit suivre la date de départ');

  const endDate = end_at.slice(0, 10);
  const candidates = (await collectDrivers()).filter((d) =>
    d.status !== 'unavailable' && (!d.license_expiry || d.license_expiry >= endDate),
  );
  const free = [];
  for (const d of candidates) {
    if (d.id != null) {
      const clash = await driverConflict(null, d.id, start_at, end_at);
      if (clash) continue;
    }
    free.push(d);
  }
  res.json(free);
}

async function getDriverById(id) {
  const numeric = Number(id);
  // Un identifiant peut être celui d'un compte « driver » : on résout d'abord
  // son profil, puis on retombe sur l'identifiant du profil conducteur.
  const user = await User.findOne({ id: numeric }).lean();
  if (user) {
    const byUser = await Driver.findOne({ user_id: numeric }).lean();
    const profile = byUser || await ensureDriverProfile(user);
    if (profile && await isDriverRole(user)) return { ...profile, has_user: true };
  }
  const driver = await Driver.findOne({ id: numeric }).lean();
  if (driver) return { ...driver, has_user: driver.user_id != null ? true : undefined };
  throw notFound('Conducteur introuvable');
}

async function isDriverRole(user) {
  if (!user) return false;
  const role = await Role.findOne({ id: user.role_id }, { name: 1 }).lean();
  return role?.name === 'driver';
}

export async function getOne(req, res) {
  res.json(await getDriverById(req.params.id));
}

export async function missions(req, res) {
  const d = await getDriverById(req.params.id);
  const driverId = d.id;
  const rows = driverId != null ? await Reservation.find({
    driver_id: Number(driverId),
    status: { $in: ['validated', 'in_progress', 'completed'] },
  }).sort({ start_at: -1 }).lean() : [];

  const vehicleIds = [...new Set(rows.map((r) => r.vehicle_id).filter(Boolean))];
  const vehicles = await Vehicle.find({ id: { $in: vehicleIds } }, { id: 1, registration: 1, brand: 1, model: 1 }).lean();
  const vmap = Object.fromEntries(vehicles.map((v) => [v.id, v]));

  res.json(rows.map((r) => {
    const v = vmap[r.vehicle_id] || {};
    return {
      id: r.id,
      start_at: r.start_at,
      end_at: r.end_at,
      destination: r.destination,
      purpose: r.purpose,
      status: r.status,
      mileage_start: r.mileage_start,
      mileage_end: r.mileage_end,
      registration: v.registration ?? null,
      brand: v.brand ?? null,
      model: v.model ?? null,
    };
  }));
}

export async function create(req, res) {
  const data = parseBody(req.body, schema);
  const { password, ...fields } = data;
  fields.status ??= STATUS_DEFAULT;

  // Un conducteur créé ici dispose toujours d'un compte avec le rôle « driver »,
  // afin de pouvoir consulter ses réservations et recevoir ses notifications.
  let userId = fields.user_id ?? null;
  const driverRole = await Role.findOne({ name: 'driver' }, { id: 1 }).lean();
  if (!driverRole) throw badRequest("Le rôle conducteur n'existe pas");

  if (userId != null) {
    const target = await User.findOne({ id: userId }, { id: 1, role_id: 1 }).lean();
    if (!target) throw badRequest('Compte utilisateur introuvable');
    const currentRole = await Role.findOne({ id: target.role_id }, { name: 1 }).lean();
    if (['admin', 'manager'].includes(currentRole?.name)) throw conflict('Impossible de transformer un compte administrateur/gestionnaire en conducteur');
    if (await Driver.findOne({ user_id: userId }).lean()) throw conflict('Ce compte possède déjà un profil conducteur');
    await ensureUserHasDriverRole(userId);
  } else if (fields.email) {
    const existing = await User.findOne({ email: fields.email }, { id: 1, role_id: 1 }).lean();
    if (existing) {
      const currentRole = await Role.findOne({ id: existing.role_id }, { name: 1 }).lean();
      if (['admin', 'manager'].includes(currentRole?.name)) throw conflict('Cet email appartient à un compte administrateur/gestionnaire');
      userId = existing.id;
      if (await Driver.findOne({ user_id: userId }).lean()) throw conflict('Ce compte possède déjà un profil conducteur');
      await ensureUserHasDriverRole(userId);
    } else {
      const now = new Date().toISOString();
      userId = await insertRow(User, {
        role_id: driverRole.id,
        first_name: fields.first_name,
        last_name: fields.last_name,
        email: fields.email,
        password_hash: await bcrypt.hash(password || 'Password1!', 10),
        phone: fields.phone ?? null,
        active: 1,
        email_verified: 1,
        verification_code: null,
        verification_expires_at: null,
        created_at: now,
        updated_at: now,
      });
    }
  }

  const now = new Date().toISOString();
  const id = await insertRow(Driver, { ...fields, user_id: userId, created_at: now, updated_at: now });
  const row = await Driver.findOne({ id }).lean();
  res.status(201).json({ ...row, has_user: true });
}

export async function update(req, res) {
  const id = Number(req.params.id);
  // Un compte « driver » sans profil peut être édité : on crée son profil à la volée.
  const row0 = await getDriverById(id);

  const data = parseBody(req.body, schema, { partial: true });
  // Le rattachement à un compte n'est pas modifiable ici (voir create).
  const { password, user_id: _ignoredUserId, ...fields } = data;

  if (fields.status !== undefined) {
    const hasInProgress = await Reservation.exists({ driver_id: row0.id, status: 'in_progress' });
    if (hasInProgress) throw conflict("Impossible de modifier le statut d'un conducteur actuellement en mission");
    if (fields.status === 'on_mission') throw badRequest("Le statut 'en mission' est géré automatiquement lors du démarrage d'une réservation");
    if (fields.status === 'unavailable') {
      const blocking = await Reservation.exists({ driver_id: row0.id, status: { $in: ['validated', 'in_progress'] } });
      if (blocking) throw conflict('Ce conducteur a des réservations validées/en cours : réaffectez ou annulez-les avant de le rendre indisponible');
    }
  }

  await updateRow(Driver, row0.id, { ...fields, updated_at: new Date().toISOString() });

  // Synchronise les informations avec le compte utilisateur lié.
  const userId = row0.user_id;
  if (userId != null) {
    const userFields = {};
    for (const key of ['first_name', 'last_name', 'phone', 'email']) {
      if (fields[key] !== undefined) userFields[key] = fields[key];
    }
    if (password) userFields.password_hash = await bcrypt.hash(password, 10);
    if (Object.keys(userFields).length) {
      userFields.updated_at = new Date().toISOString();
      await updateRow(User, userId, userFields);
    }
  }

  const row = await Driver.findOne({ id: row0.id }).lean();
  res.json({ ...row, has_user: userId != null });
}

export async function remove(req, res) {
  const id = Number(req.params.id);
  const driver = await getDriverById(id);
  const refs = await Reservation.countDocuments({ driver_id: { $in: [driver.id, driver.user_id].filter((x) => x != null) } });
  if (refs > 0) throw conflict('Impossible de supprimer un conducteur lié à des missions/réservations (historique).');
  // Sans cela, le compte « driver » recréerait automatiquement son profil au prochain login.
  await removeDriverRole(driver.user_id);
  await Driver.deleteOne({ id: driver.id });
  res.status(204).end();
}
