import { Notification, User, Role } from '../models/index.js';
import { insertRow } from '../utils/sql.js';

// Les liens sont stockés tels quels ; toutes les pages de l'application sont
// montées sous /app, on normalise donc ici pour éviter les clics qui ramènent
// à l'accueil (Landing) au lieu d'ouvrir la bonne page.
function appLink(link) {
  if (!link || typeof link !== 'string') return null;
  return link.startsWith('/app/') ? link : `/app${link.startsWith('/') ? '' : '/'}${link}`;
}

export async function createNotification({ user_id = null, user_ids = null, type = 'info', title = '', message, link = null, meta = null }) {
  const targets = Array.isArray(user_ids) ? user_ids.filter(Boolean) : (user_id ? [user_id] : []);
  link = appLink(link);
  if (!targets.length || !message) return [];
  const now = new Date().toISOString();
  const ids = [];
  for (const uid of targets) {
    const id = await insertRow(Notification, {
      user_id: Number(uid),
      type,
      title: String(title || '').slice(0, 120),
      message: String(message).slice(0, 1000),
      link,
      meta,
      is_read: 0,
      read_at: null,
      created_at: now,
    });
    ids.push(id);
  }
  return ids;
}

export async function notifyUsersByRoles(roles, payload) {
  const roleDocs = await Role.find({ name: { $in: roles } }, { id: 1 }).lean();
  const wanted = roleDocs.map((r) => r.id);
  if (!wanted.length) return [];
  const users = await User.find({ role_id: { $in: wanted }, active: 1 }, { id: 1 }).lean();
  return createNotification({ user_ids: users.map((u) => u.id), ...payload });
}

export async function listForUser(userId, { limit = 30, unreadOnly = false } = {}) {
  const filter = { user_id: Number(userId) };
  if (unreadOnly) filter.is_read = 0;
  const rows = await Notification.find(filter).sort({ id: -1 }).limit(Math.min(100, Math.max(1, Number(limit) || 30))).lean();
  const unread = await Notification.countDocuments({ user_id: Number(userId), is_read: 0 });
  return { notifications: rows, unread };
}

export async function markRead(userId, id) {
  const now = new Date().toISOString();
  const res = await Notification.updateOne({ id: Number(id), user_id: Number(userId) }, { $set: { is_read: 1, read_at: now } });
  return res.matchedCount > 0;
}

export async function markAllRead(userId) {
  const now = new Date().toISOString();
  const res = await Notification.updateMany({ user_id: Number(userId), is_read: 0 }, { $set: { is_read: 1, read_at: now } });
  return res.modifiedCount || 0;
}
