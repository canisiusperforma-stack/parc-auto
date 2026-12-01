import { Invoice, Payment, Reservation, User, Vehicle, Driver, Contract } from '../models/index.js';
import { STAFF } from '../middlewares/auth.js';
import { badRequest, conflict, notFound } from '../utils/httpError.js';
import { parseBody, str, int, num, datetime, enumOf, nowSql } from '../utils/validate.js';
import { insertRow, withTransaction } from '../utils/sql.js';
import { getOrg } from '../services/settings.js';
import { nextNumber } from '../services/documentNumbers.js';
import { createContractIfMissing, createInvoice, invoiceTotal, paymentDeadlineFor, recalcInvoice, round2 } from '../services/billing.js';
import * as automation from '../services/automation.js';

const isStaff = (user) => STAFF.includes(user.role);
export const PAYMENT_METHODS = ['especes', 'mobile_money', 'virement', 'cheque', 'carte'];

function isValidatedPayment(p) { return p?.status === 'validated' || !p?.status; }

async function enrichInvoice(inv) {
  if (!inv) return null;
  const [r, payments] = await Promise.all([
    Reservation.findOne({ id: inv.reservation_id }).lean(),
    Payment.find({ invoice_id: inv.id }).lean(),
  ]);
  const [u, v] = await Promise.all([
    r ? User.findOne({ id: r.user_id }).lean() : null,
    r?.vehicle_id ? Vehicle.findOne({ id: r.vehicle_id }).lean() : null,
  ]);
  const paid = round2(payments.reduce((s, p) => s + (isValidatedPayment(p) ? Number(p.amount || 0) : 0), 0));
  const pending = round2(payments.reduce((s, p) => s + (p.status === 'pending' ? Number(p.amount || 0) : 0), 0));
  return {
    ...inv,
    payment_deadline: inv.payment_deadline || paymentDeadlineFor(r),
    user_id: r?.user_id ?? null,
    destination: r?.destination ?? null,
    purpose: r?.purpose ?? null,
    passengers: r?.passengers ?? null,
    start_at: r?.start_at ?? null,
    end_at: r?.end_at ?? null,
    reservation_status: r?.status ?? null,
    first_name: u?.first_name ?? null,
    last_name: u?.last_name ?? null,
    email: u?.email ?? null,
    phone: u?.phone ?? null,
    registration: v?.registration ?? null,
    brand: v?.brand ?? null,
    model: v?.model ?? null,
    paid,
    pending_amount: pending,
  };
}

async function loadInvoice(id, user) {
  const inv = await Invoice.findOne({ id: Number(id) }).lean();
  if (!inv) throw notFound('Facture introuvable');
  const full = await enrichInvoice(inv);
  if (!(isStaff(user) || full.user_id === user.id)) throw notFound('Facture introuvable');
  return full;
}

export async function listInvoices(req, res) {
  let filter = {};
  if (!isStaff(req.user)) {
    const myRes = await Reservation.find({ user_id: req.user.id }, { id: 1 }).lean();
    filter.reservation_id = { $in: myRes.map((r) => r.id) };
  }
  if (req.query.status) filter.status = String(req.query.status);
  const rows = await Invoice.find(filter).sort({ id: -1 }).lean();
  const enriched = await Promise.all(rows.map(enrichInvoice));
  res.json(enriched.map((i) => ({ ...i, balance: i.status === 'cancelled' ? 0 : round2(i.total - i.paid) })));
}

export async function getInvoice(req, res) {
  const inv = await loadInvoice(req.params.id, req.user);
  const payments = await Payment.find({ invoice_id: inv.id }).sort({ id: 1 }).lean();
  const recByIds = [...new Set(payments.map((p) => p.recorded_by).filter(Boolean))];
  const users = await User.find({ id: { $in: recByIds } }, { id: 1, first_name: 1, last_name: 1 }).lean();
  const umap = Object.fromEntries(users.map((u) => [u.id, `${u.first_name} ${u.last_name}`]));
  const payRows = payments.map((p) => ({
    id: p.id, receipt_number: p.receipt_number, amount: p.amount, method: p.method, reference: p.reference, paid_at: p.paid_at,
    status: p.status || 'validated', recorded_by_name: umap[p.recorded_by] ?? null,
  }));

  const pending = round2(payments.reduce((s, p) => s + (p.status === 'pending' ? Number(p.amount || 0) : 0), 0));
  res.json({
    org: await getOrg(null),
    invoice: {
      id: inv.id, number: inv.number, issue_date: inv.issue_date, payment_deadline: inv.payment_deadline, status: inv.status, notes: inv.notes,
      days: inv.days, unit_price: inv.unit_price, discount: inv.discount,
      subtotal: round2(inv.days * inv.unit_price), total: inv.total,
      paid: round2(inv.paid), pending,
      balance: inv.status === 'cancelled' ? 0 : round2(inv.total - inv.paid),
      user_id: inv.user_id,
    },
    client: { name: `${inv.first_name} ${inv.last_name}`, email: inv.email, phone: inv.phone },
    reservation: {
      id: inv.reservation_id, status: inv.reservation_status, destination: inv.destination, purpose: inv.purpose,
      passengers: inv.passengers, start_at: inv.start_at, end_at: inv.end_at,
    },
    vehicle: inv.registration ? { registration: inv.registration, brand: inv.brand, model: inv.model } : null,
    payments: payRows,
  });
}

export async function createInvoiceForReservation(req, res) {
  const overrides = parseBody(req.body, {
    days: int({ min: 1, max: 3650 }),
    unit_price: num({ min: 0 }),
    discount: num({ min: 0 }),
    notes: str({ max: 255 }),
  });
  const id = await withTransaction(null, (conn) => createInvoice(conn, Number(req.params.id), req.user.id, overrides));
  res.status(201).json({ id });
  void automation.onInvoiceCreated(id);
}

export async function updateInvoice(req, res) {
  const changes = parseBody(req.body, {
    days: int({ min: 1, max: 3650, notNull: true }),
    unit_price: num({ min: 0, notNull: true }),
    discount: num({ min: 0, notNull: true }),
    notes: str({ max: 255 }),
  }, { partial: true });

  await withTransaction(null, async (conn) => {
    const session = conn.session;
    const inv = await Invoice.findOne({ id: Number(req.params.id) }).session(session || null);
    if (!inv) throw notFound('Facture introuvable');
    if (inv.status === 'cancelled') throw conflict('Une facture annulée ne peut pas être modifiée');

    const next = { days: inv.days, unit_price: inv.unit_price, discount: inv.discount, notes: inv.notes, ...changes };
    if (next.discount > next.days * next.unit_price) throw badRequest('La remise ne peut pas dépasser le montant de la location');
    const total = invoiceTotal(next);

    const pays = await Payment.find({ invoice_id: inv.id }).session(session || null).lean();
    const paid = round2(pays.reduce((s, p) => s + Number(p.amount || 0), 0));
    if (total < paid - 0.005) throw conflict(`Le total (${total}) ne peut pas être inférieur aux paiements déjà reçus (${paid})`);

    await Invoice.updateOne({ id: inv.id }, { $set: { ...next, total } }, session ? { session } : {});
    inv.total = total;
    await recalcInvoice(conn, inv.id);
  });
  await getInvoice(req, res);
}

export async function addPayment(req, res) {
  const data = parseBody(req.body, {
    amount: num({ required: true, min: 0.01 }),
    method: enumOf(PAYMENT_METHODS, { required: true }),
    reference: str({ max: 80 }),
    paid_at: datetime(),
  });
  const paidAt = data.paid_at ?? nowSql();
  if (paidAt > nowSql()) throw badRequest('La date du paiement ne peut pas être dans le futur');

  const paymentId = await withTransaction(null, async (conn) => {
    const session = conn.session;
    const inv = await Invoice.findOne({ id: Number(req.params.id) }).session(session || null).lean();
    if (!inv) throw notFound('Facture introuvable');
    if (inv.status === 'cancelled') throw conflict('Cette facture est annulée');

    const payments = await Payment.find({ invoice_id: inv.id }).session(session || null).lean();
    const paid = round2(payments.reduce((s, p) => s + (isValidatedPayment(p) ? Number(p.amount || 0) : 0), 0));
    const remaining = round2(inv.total - paid);
    if (remaining <= 0) throw conflict('Cette facture est déjà entièrement payée');
    if (data.amount > remaining + 0.005) throw conflict(`Le montant dépasse le solde restant (${remaining})`);

    // Remet `paid_amount` à jour si des écritures anciennes l'avaient laissé obsolète.
    if (Math.abs(Number(inv.paid_amount || 0) - paid) > 0.005) {
      await Invoice.updateOne(
        { id: inv.id, paid_amount: Number(inv.paid_amount || 0) },
        { $set: { paid_amount: paid } },
        session ? { session } : {},
      );
    }
    // Incrément atomique sous condition : même sans transaction (MongoDB standalone),
    // deux paiements concurrents ne peuvent pas tous deux dépasser le solde.
    const reserved = await Invoice.updateOne(
      {
        id: inv.id,
        status: { $ne: 'cancelled' },
        $expr: { $lte: [{ $add: ['$paid_amount', data.amount] }, '$total'] },
      },
      { $inc: { paid_amount: data.amount } },
      session ? { session } : {},
    );
    if (!reserved.matchedCount) throw conflict(`Le montant dépasse le solde restant (${remaining})`);

    const receipt = await nextNumber(conn, 'receipt');
    const id = await insertRow(Payment, {
      receipt_number: receipt,
      invoice_id: inv.id,
      amount: data.amount,
      method: data.method,
      reference: data.reference ?? null,
      status: 'validated',
      paid_at: paidAt,
      recorded_by: req.user.id,
      validated_by: req.user.id,
      validated_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    }, session);
    await recalcInvoice(conn, inv.id);
    return id;
  });
  res.status(201).json({ id: paymentId });
  void automation.onPaymentRecorded(paymentId);
}

export async function submitPayment(req, res) {
  const data = parseBody(req.body, {
    reference: str({ required: true, max: 120 }),
    method: enumOf(PAYMENT_METHODS),
  });
  const invoiceId = Number(req.params.id);
  const paymentId = await withTransaction(null, async (conn) => {
    const session = conn.session;
    const inv = await Invoice.findOne({ id: invoiceId }).session(session || null).lean();
    if (!inv) throw notFound('Facture introuvable');
    const full = await enrichInvoice(inv);
    if (full.user_id !== req.user.id) throw notFound('Facture introuvable');
    if (inv.status === 'cancelled') throw conflict('Cette facture est annulée');

    const payments = await Payment.find({ invoice_id: inv.id }).session(session || null).lean();
    const paid = round2(payments.reduce((s, p) => s + (isValidatedPayment(p) ? Number(p.amount || 0) : 0), 0));
    const pending = round2(payments.reduce((s, p) => s + (p.status === 'pending' ? Number(p.amount || 0) : 0), 0));
    const remaining = round2(inv.total - paid);
    if (remaining <= 0) throw conflict('Cette facture est déjà entièrement payée');
    if (pending > 0) throw conflict('Un paiement est déjà en attente de validation pour cette facture');

    const now = new Date().toISOString();
    const id = await insertRow(Payment, {
      invoice_id: inv.id,
      amount: remaining,
      method: data.method || 'mobile_money',
      reference: data.reference,
      status: 'pending',
      paid_at: now,
      recorded_by: req.user.id,
      validated_by: null,
      validated_at: null,
      created_at: now,
    }, session);
    return id;
  });
  res.status(201).json({ id: paymentId, status: 'pending' });
  void automation.onPaymentSubmitted(paymentId);
}

export async function validatePayment(req, res) {
  const paymentId = Number(req.params.paymentId);
  const result = await withTransaction(null, async (conn) => {
    const session = conn.session;
    const p = await Payment.findOne({ id: paymentId }).session(session || null).lean();
    if (!p) throw notFound('Paiement introuvable');
    if (p.status === 'validated' && p.receipt_number) return { id: p.id, already: true };
    if (p.status === 'rejected') throw conflict('Ce paiement a été rejeté');

    const inv = await Invoice.findOne({ id: p.invoice_id }).session(session || null).lean();
    if (!inv) throw notFound('Facture introuvable');
    if (inv.status === 'cancelled') throw conflict('Facture annulée');

    const payments = await Payment.find({ invoice_id: inv.id }).session(session || null).lean();
    const paid = round2(payments.reduce((s, x) => s + (x.id !== p.id && isValidatedPayment(x) ? Number(x.amount || 0) : 0), 0));
    const remaining = round2(inv.total - paid);
    if (Number(p.amount) > remaining + 0.005) throw conflict(`Le montant dépasse le solde restant (${remaining})`);

    const receipt = p.receipt_number || await nextNumber(conn, 'receipt');
    await Payment.updateOne(
      { id: p.id },
      { $set: { status: 'validated', receipt_number: receipt, validated_by: req.user.id, validated_at: new Date().toISOString() } },
      session ? { session } : {},
    );
    await recalcInvoice(conn, inv.id);
    return { id: p.id, receipt_number: receipt };
  });
  res.json(result);
  if (!result.already) void automation.onPaymentValidated(paymentId);
}

export async function rejectPayment(req, res) {
  const paymentId = Number(req.params.paymentId);
  const { reason } = parseBody(req.body || {}, { reason: str({ max: 255 }) });
  const p = await Payment.findOne({ id: paymentId }).lean();
  if (!p) throw notFound('Paiement introuvable');
  if (p.status === 'validated') throw conflict('Un paiement validé ne peut pas être rejeté');
  if (p.status === 'rejected') return res.json({ id: p.id, status: 'rejected' });
  await Payment.updateOne({ id: p.id }, { $set: { status: 'rejected', rejection_reason: reason || null, validated_by: req.user.id, validated_at: new Date().toISOString() } });
  res.json({ id: p.id, status: 'rejected' });
  void automation.onPaymentRejected(paymentId, reason);
}

export async function deletePayment(req, res) {
  await withTransaction(null, async (conn) => {
    const session = conn.session;
    const p = await Payment.findOne({ id: Number(req.params.id) }).session(session || null).lean();
    if (!p) throw notFound('Paiement introuvable');
    await Payment.deleteOne({ id: p.id }, session ? { session } : {});
    await recalcInvoice(conn, p.invoice_id);
  });
  res.status(204).end();
}

export async function getReceipt(req, res) {
  const p = await Payment.findOne({ id: Number(req.params.id) }).lean();
  if (!p) throw notFound('Reçu introuvable');
  if (p.status === 'pending' || p.status === 'rejected' || !p.receipt_number) throw conflict('Aucun reçu disponible pour un paiement en attente ou rejeté');
  const inv = await loadInvoice(p.invoice_id, req.user);

  const pays = await Payment.find({ invoice_id: p.invoice_id, id: { $lte: p.id } }).lean();
  const paid_until = round2(pays.reduce((s, x) => s + (isValidatedPayment(x) ? Number(x.amount || 0) : 0), 0));
  const cashier = p.recorded_by ? await User.findOne({ id: p.recorded_by }).lean() : null;

  res.json({
    org: await getOrg(null),
    receipt: {
      id: p.id, number: p.receipt_number, amount: p.amount, method: p.method, reference: p.reference, paid_at: p.paid_at,
      balance_after: round2(inv.total - paid_until), recorded_by: cashier ? `${cashier.first_name} ${cashier.last_name}` : null,
    },
    invoice: { id: inv.id, number: inv.number, total: inv.total },
    client: { name: `${inv.first_name} ${inv.last_name}`, email: inv.email, phone: inv.phone },
    reservation: { id: inv.reservation_id, destination: inv.destination, start_at: inv.start_at, end_at: inv.end_at },
    vehicle: inv.registration ? { registration: inv.registration, brand: inv.brand, model: inv.model } : null,
  });
}

export async function createContract(req, res) {
  const { id, created } = await withTransaction(null, (conn) => createContractIfMissing(conn, Number(req.params.id), req.user.id));
  res.status(created ? 201 : 200).json({ id, created });
}

export async function getContract(req, res) {
  const r = await Reservation.findOne({ id: Number(req.params.id) }).lean();
  if (!r) throw notFound('Réservation introuvable');

  const assignedDriver = req.user.driver_id != null && r.driver_id === req.user.driver_id;
  if (!(isStaff(req.user) || r.user_id === req.user.id || assignedDriver)) throw notFound('Réservation introuvable');

  const [c, u, v, d, inv] = await Promise.all([
    Contract.findOne({ reservation_id: r.id }).lean(),
    User.findOne({ id: r.user_id }).lean(),
    r.vehicle_id ? Vehicle.findOne({ id: r.vehicle_id }).lean() : null,
    r.driver_id ? Driver.findOne({ id: r.driver_id }).lean() : null,
    Invoice.findOne({ reservation_id: r.id, status: { $ne: 'cancelled' } }).lean(),
  ]);

  if (!c) throw notFound("Aucun contrat n'a encore été généré pour cette réservation");

  res.json({
    org: await getOrg(null),
    contract: { id: c.id, number: c.number, issued_at: c.issued_at, signed_at: c.signed_at },
    client: u ? { name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || '—', email: u.email ?? null, phone: u.phone ?? null } : null,
    reservation: {
      id: r.id, status: r.status, start_at: r.start_at, end_at: r.end_at, destination: r.destination,
      purpose: r.purpose, passengers: r.passengers, mileage_start: r.mileage_start, mileage_end: r.mileage_end,
    },
    vehicle: v ? {
      registration: v.registration, brand: v.brand, model: v.model, year: v.year, color: v.color, fuel_type: v.fuel_type,
      transmission: v.transmission, seats: v.seats, mileage: r.mileage_start ?? v.mileage,
      insurance_company: v.insurance_company, insurance_expiry: v.insurance_expiry,
    } : null,
    driver: d ? { name: `${d.first_name} ${d.last_name}`, phone: d.phone, license_number: d.license_number, license_category: d.license_category } : null,
    invoice: inv ? { number: inv.number, total: inv.total } : null,
  });
}

export async function signContract(req, res) {
  const result = await Contract.updateOne({ id: Number(req.params.id), signed_at: null }, { $set: { signed_at: nowSql() } });
  if (!result.matchedCount) {
    const exists = await Contract.findOne({ id: Number(req.params.id) }).lean();
    if (!exists) throw notFound('Contrat introuvable');
    throw conflict('Ce contrat est déjà signé');
  }
  res.json({ signed: true });
}