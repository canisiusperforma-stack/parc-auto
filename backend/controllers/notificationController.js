import { parseBody, int } from '../utils/validate.js';
import * as notifications from '../services/notifications.js';

export async function list(req, res) {
  const limit = req.query.limit ? Number(req.query.limit) : 30;
  const unreadOnly = req.query.unread === '1' || req.query.unread === 'true';
  res.json(await notifications.listForUser(req.user.id, { limit, unreadOnly }));
}

export async function readOne(req, res) {
  const ok = await notifications.markRead(req.user.id, req.params.id);
  res.json({ ok });
}

export async function readAll(req, res) {
  const updated = await notifications.markAllRead(req.user.id);
  res.json({ updated });
}
