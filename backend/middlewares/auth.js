import jwt from 'jsonwebtoken';
import { User, Role, Driver } from '../models/index.js';
import { HttpError, forbidden } from '../utils/httpError.js';
import { ensureDriverProfile } from '../services/driverProfiles.js';

export const ROLES = { ADMIN: 'admin', MANAGER: 'manager', USER: 'user', DRIVER: 'driver' };
export const STAFF = [ROLES.ADMIN, ROLES.MANAGER];

export function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
}

export async function authenticate(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'Authentification requise');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Session invalide ou expirée');
  }

  const user = await User.findOne({ id: Number(payload.sub) }).lean();
  if (!user || !user.active || !user.email_verified) throw new HttpError(401, 'Compte introuvable, non vérifié ou désactivé');

  const role = await Role.findOne({ id: user.role_id }).lean();
  let driver = await Driver.findOne({ user_id: user.id }, { id: 1 }).lean();
  // Un compte créé avec le rôle « driver » doit être affectable : on lui crée
  // son profil conducteur s'il n'existe pas encore.
  if (!driver && role?.name === 'driver') {
    driver = await ensureDriverProfile({ ...user, role_id: user.role_id });
  }

  req.user = {
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    phone: user.phone ?? null,
    active: user.active,
    role: role?.name,
    // Un ancien conducteur (devenu user/admin) ne doit pas conserver l'accès
    // aux réservations qui lui étaient affectées.
    driver_id: role?.name === ROLES.DRIVER ? (driver?.id ?? null) : null,
  };
  next();
}

export const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) throw forbidden();
  next();
};