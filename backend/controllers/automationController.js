import { runSmartReminders, getAdvancedAnalytics } from '../services/smartAutomation.js';
import { readOutbox } from '../services/email.js';

export async function runReminders(req, res) {
  res.json(await runSmartReminders({ actorUserId: req.user.id }));
}

export async function analytics(req, res) {
  res.json(await getAdvancedAnalytics(req.user));
}

/** Emails simulés ou refusés par le SMTP : consultables pendant la démo. */
export async function emailOutbox(req, res) {
  res.json(await readOutbox(req.query.limit ? Number(req.query.limit) : 20));
}
