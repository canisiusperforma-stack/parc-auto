import mongoose from 'mongoose';
import { nextId } from '../models/index.js';

export function whereBuilder() {
  const clauses = [];
  const params = [];
  return {
    add(clause, ...values) {
      clauses.push(clause);
      params.push(...values);
    },
    get sql() {
      return clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    },
    params,
  };
}

export const likeTerm = (q) => `%${String(q).replace(/[\\%_]/g, '\\$&')}%`;
export const likeRegex = (q) => new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

export async function withTransaction(_dbOrModel, fn) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await fn({ session });
    });
    return result;
  } catch (err) {
    // Standalone MongoDB (no replica set) ne supporte pas les transactions.
    if (/Transaction numbers are only allowed|replica set|Transaction support/i.test(err.message)) {
      return fn({ session: null });
    }
    throw err;
  } finally {
    await session.endSession();
  }
}

export async function insertRow(Model, data, session = null) {
  const doc = { ...data };
  if (doc.id == null) doc.id = await nextId(Model.modelName, session);
  const [created] = await Model.create([doc], session ? { session } : {});
  return created.id;
}

export async function updateRow(Model, id, data, session = null) {
  const keys = Object.keys(data);
  if (!keys.length) return 0;
  const res = await Model.updateOne({ id: Number(id) }, { $set: data }, session ? { session } : {});
  return res.matchedCount || 0;
}