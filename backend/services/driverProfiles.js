import { Role, User, Driver } from '../models/index.js';
import { insertRow } from '../utils/sql.js';

// Un compte créé avec le rôle « driver » doit toujours avoir un profil conducteur :
// c'est ce profil qui porte le numéro de permis et qui est affecté aux réservations.
// En attendant que le dossier soit complété, on utilise un numéro clearly identifié.
const pendingLicense = (userId) => `EN-ATTENTE-${userId}`;

export async function driverRoleId() {
  const role = await Role.findOne({ name: 'driver' }, { id: 1 }).lean();
  return role?.id ?? null;
}

export async function findDriverForUser(userId) {
  if (!userId) return null;
  return Driver.findOne({ user_id: Number(userId) }).lean();
}

/** Crée le profil conducteur manquant pour un compte ayant le rôle « driver ». */
export async function ensureDriverProfile(userOrId) {
  const user = userOrId && typeof userOrId === 'object'
    ? userOrId
    : await User.findOne({ id: Number(userOrId) }).lean();
  if (!user) return null;

  const roleId = await driverRoleId();
  if (roleId == null || user.role_id !== roleId) return null;

  const existing = await findDriverForUser(user.id);
  if (existing) return existing;

  const now = new Date().toISOString();
  const id = await insertRow(Driver, {
    user_id: user.id,
    first_name: user.first_name || '',
    last_name: user.last_name || '',
    phone: user.phone ?? null,
    email: user.email ?? null,
    address: null,
    license_number: pendingLicense(user.id),
    license_category: null,
    // Pas de date renseignée : le permis est « à compléter », mais le conducteur
    // reste affectable (les règles de validation ignorent une date absente).
    license_expiry: null,
    status: 'available',
    hire_date: null,
    created_at: now,
    updated_at: now,
  });
  return Driver.findOne({ id }).lean();
}

/** Répare les comptes « driver » créés avant la mise en place de cette synchronisation. */
export async function ensureAllDriverProfiles() {
  const roleId = await driverRoleId();
  if (roleId == null) return 0;
  const users = await User.find({ role_id: roleId }, { id: 1, first_name: 1, last_name: 1, email: 1, phone: 1 }).lean();
  let created = 0;
  for (const user of users) {
    if (!(await findDriverForUser(user.id))) {
      await ensureDriverProfile(user);
      created += 1;
    }
  }
  return created;
}

/** Retire le rôle « driver » d'un compte (utilisé quand le profil est supprimé). */
export async function removeDriverRole(userId) {
  if (!userId) return null;
  const roleId = await driverRoleId();
  const user = await User.findOne({ id: Number(userId) }, { id: 1, role_id: 1 }).lean();
  if (!user || roleId == null || user.role_id !== roleId) return null;
  const fallback = await Role.findOne({ name: 'user' }, { id: 1 }).lean();
  if (!fallback) return null;
  await User.updateOne({ id: user.id }, { $set: { role_id: fallback.id, updated_at: new Date().toISOString() } });
  return fallback.id;
}

/** Donne le rôle « driver » à un compte lié à un profil conducteur (si ce n'est pas déjà le cas). */
export async function ensureUserHasDriverRole(userId) {
  if (!userId) return null;
  const roleId = await driverRoleId();
  if (roleId == null) return null;
  const user = await User.findOne({ id: Number(userId) }, { id: 1, role_id: 1 }).lean();
  if (!user) return null;
  if (user.role_id !== roleId) {
    await User.updateOne({ id: user.id }, { $set: { role_id: roleId, updated_at: new Date().toISOString() } });
  }
  return roleId;
}
