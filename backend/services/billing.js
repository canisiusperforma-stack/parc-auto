import { badRequest, conflict, notFound } from '../utils/httpError.js';
import { Reservation, Vehicle, Invoice, Payment, Contract } from '../models/index.js';
import { insertRow } from '../utils/sql.js';
import { nextNumber } from './documentNumbers.js';

export const DOCUMENT_STATUSES = ['validated', 'in_progress', 'completed'];

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export function billableDays(startAt, endAt) {
  const ms = new Date(endAt.replace(' ', 'T')) - new Date(startAt.replace(' ', 'T'));
  return Math.max(1, Math.ceil(ms / 86_400_000));
}

export const invoiceTotal = ({ days, unit_price, discount }) => Math.max(0, round2(days * unit_price - discount));

/** Date locale (AAAA-MM-JJ) décalée de `days` jours, utilisée pour les échéances. */
export const shiftDate = (dateStr, days) => {
  const d = new Date(`${String(dateStr || '').slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  d.setDate(d.getDate() + days);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** Règle métier : une facture doit être réglée une semaine avant le départ. */
export const paymentDeadlineFor = (reservation) => (reservation?.start_at ? shiftDate(reservation.start_at, -7) : null);

export async function recalcInvoice(conn, invoiceId) {
  const session = conn?.session || null;
  const inv = await Invoice.findOne({ id: Number(invoiceId) }).session(session || null).lean();
  if (!inv) throw notFound('Facture introuvable');

  const payments = await Payment.find({ invoice_id: inv.id }, { amount: 1, status: 1 }).session(session || null).lean();
  const paid = round2(payments.reduce((s, p) => s + (p.status === 'validated' || !p.status ? Number(p.amount || 0) : 0), 0));

  let status = inv.status;
  const updates = { paid_amount: paid };
  if (status !== 'cancelled') {
    if (paid >= inv.total - 0.005) status = 'paid';
    else if (paid > 0) status = 'partial';
    else status = 'unpaid';
    updates.status = status;
  }
  await Invoice.updateOne({ id: inv.id }, { $set: updates }, session ? { session } : {});
  return { paid, total: inv.total, status: updates.status ?? status };
}

export async function createInvoice(conn, reservationId, userId, overrides = {}) {
  const session = conn?.session || null;
  const rq = Reservation.findOne({ id: Number(reservationId) }).lean();
  if (session) rq.session(session);
  const r = await rq;
  if (!r) throw notFound('Réservation introuvable');
  if (!DOCUMENT_STATUSES.includes(r.status)) throw conflict('Seule une réservation validée peut être facturée');

  const eq = Invoice.findOne({ reservation_id: Number(reservationId) }).lean();
  if (session) eq.session(session);
  const existing = await eq;
  if (existing) throw conflict(`Une facture existe déjà pour cette réservation (${existing.number})`);

  const vq = Vehicle.findOne({ id: r.vehicle_id }, { daily_rate: 1 }).lean();
  if (session) vq.session(session);
  const vehicle = await vq;
  const days = overrides.days ?? billableDays(r.start_at, r.end_at);
  const unit_price = overrides.unit_price ?? vehicle?.daily_rate ?? 0;
  const discount = overrides.discount ?? 0;
  const total = invoiceTotal({ days, unit_price, discount });
  if (discount > days * unit_price) throw badRequest('La remise ne peut pas dépasser le montant de la location');

  const number = await nextNumber(conn, 'invoice');
  const today = new Date().toISOString().slice(0, 10);
  const id = await insertRow(Invoice, {
    number,
    reservation_id: Number(reservationId),
    issue_date: today,
    payment_deadline: paymentDeadlineFor(r),
    days,
    unit_price,
    discount,
    total,
    status: total === 0 ? 'paid' : 'unpaid',
    notes: overrides.notes ?? null,
    created_by: userId ?? null,
    created_at: new Date().toISOString(),
  }, session);
  return id;
}

export async function createContractIfMissing(conn, reservationId, userId) {
  const session = conn?.session || null;
  const rq = Reservation.findOne({ id: Number(reservationId) }).lean();
  if (session) rq.session(session);
  const r = await rq;
  if (!r) throw notFound('Réservation introuvable');
  if (!DOCUMENT_STATUSES.includes(r.status)) throw conflict("Le contrat n'est disponible que pour une réservation validée");

  const eq = Contract.findOne({ reservation_id: Number(reservationId) }).lean();
  if (session) eq.session(session);
  const existing = await eq;
  if (existing) return { id: existing.id, created: false };

  const number = await nextNumber(conn, 'contract');
  const id = await insertRow(Contract, {
    number,
    reservation_id: Number(reservationId),
    issued_at: new Date().toISOString(),
    signed_at: null,
    created_by: userId ?? null,
  }, session);
  return { id, created: true };
}