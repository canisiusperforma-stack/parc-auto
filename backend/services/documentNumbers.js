import { DocumentSequence } from '../models/index.js';

const PREFIX = { invoice: 'FAC', receipt: 'REC', contract: 'CTR' };

export async function nextNumber(conn, kind, date = new Date()) {
  const year = date.getFullYear();
  const opts = { new: true, upsert: true };
  if (conn?.session) opts.session = conn.session;
  const doc = await DocumentSequence.findOneAndUpdate(
    { kind, year },
    { $inc: { last_number: 1 } },
    opts,
  );
  return `${PREFIX[kind]}-${year}-${String(doc.last_number).padStart(4, '0')}`;
}