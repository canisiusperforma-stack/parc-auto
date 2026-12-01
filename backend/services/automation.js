import { Reservation, User, Vehicle, Driver, Invoice, Payment, Role } from '../models/index.js';
import { createInvoice } from './billing.js';
import { buildAndSend } from './email.js';
import { createNotification, notifyUsersByRoles } from './notifications.js';

const fmtDt = (s) => (s ? String(s).replace('T', ' ').slice(0, 16) : '—');
const fmtMoney = (n) => `${Number(n || 0).toLocaleString('fr-FR')} Ar`;
const autoInvoiceEnabled = () => String(process.env.AUTO_INVOICE_ON_VALIDATE || 'true').toLowerCase() !== 'false';

async function safe(taskName, fn) {
  try { return await fn(); }
  catch (err) { console.error(`[automation] ${taskName} failed:`, err?.message || err); return null; }
}

async function getReservationContext(reservationId) {
  const r = await Reservation.findOne({ id: Number(reservationId) }).lean();
  if (!r) return null;
  const [u, v, d, inv] = await Promise.all([
    User.findOne({ id: r.user_id }).lean(),
    r.vehicle_id ? Vehicle.findOne({ id: r.vehicle_id }).lean() : null,
    r.driver_id ? Driver.findOne({ id: r.driver_id }).lean() : null,
    Invoice.findOne({ reservation_id: r.id }).lean(),
  ]);
  return { r, u, v, d, inv };
}

function vehicleLabel(v) { return v ? `${v.brand} ${v.model} (${v.registration})` : '—'; }
function personName(u) { return u ? `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email : '—'; }

/** Récupère le compte utilisateur lié au conducteur affecté (pour email + notification). */
async function driverAccount(driver, requester) {
  if (!driver) return null;
  const user = driver.user_id ? await User.findOne({ id: driver.user_id }).lean() : null;
  if (user) return user;
  if (driver.email) {
    const byEmail = await User.findOne({ email: String(driver.email).toLowerCase() }).lean();
    if (byEmail) return byEmail;
  }
  return requester && driver.email === requester.email ? requester : null;
}

async function driverContact(driver, requester) {
  const account = await driverAccount(driver, requester);
  return {
    user_id: account?.id ?? null,
    email: account?.email ?? driver?.email ?? null,
    first_name: account?.first_name ?? driver?.first_name ?? '',
    name: personName(account || driver),
  };
}

/** Adresses email des comptes actifs ayant un des rôles donnés (résolus depuis la table roles). */
async function emailsForRoles(roles) {
  const roleDocs = await Role.find({ name: { $in: roles } }, { id: 1 }).lean();
  if (!roleDocs.length) return [];
  const users = await User.find({ role_id: { $in: roleDocs.map((r) => r.id) }, active: 1 }, { email: 1 }).lean();
  return users.map((u) => u.email).filter(Boolean);
}

export async function onReservationCreated(reservationId) {
  return safe('reservation.created', async () => {
    const ctx = await getReservationContext(reservationId);
    if (!ctx) return;
    const { r, u, v } = ctx;
    if (u?.id) {
      await createNotification({
        user_id: u.id,
        type: 'reservation',
        title: 'Demande enregistrée',
        message: `Votre demande de réservation #${r.id} (${fmtDt(r.start_at)} → ${fmtDt(r.end_at)}) est en attente de validation.`,
        link: '/reservations',
        meta: { reservation_id: r.id, status: r.status },
      });
    }
    await notifyUsersByRoles(['admin', 'manager'], {
      type: 'action',
      title: 'Nouvelle demande de réservation',
      message: `Demande #${r.id} de ${personName(u)} pour ${r.destination || '—'} (${fmtDt(r.start_at)}).`,
      link: '/reservations?status=pending',
      meta: { reservation_id: r.id },
    });
    if (u?.email) {
      await buildAndSend({
        to: u.email,
        subject: `Demande de réservation reçue #${r.id}`,
        title: 'Demande de réservation reçue',
        intro: `Bonjour ${u.first_name || ''}, votre demande de réservation a bien été enregistrée et est en attente de validation.`,
        rows: [
          { label: 'Réservation', value: `#${r.id}` },
          { label: 'Période', value: `${fmtDt(r.start_at)} → ${fmtDt(r.end_at)}` },
          { label: 'Destination', value: r.destination || '—' },
          { label: 'Motif', value: r.purpose || '—' },
          { label: 'Véhicule souhaité', value: vehicleLabel(v) },
        ],
        footerNote: 'Vous serez notifié lors de la validation ou du refus de votre demande.',
      });
    }
  });
}

/** Affectation d'un conducteur à une réservation : notification + email dédiés. */
export async function onDriverAssigned(reservationId, actorUserId = null) {
  return safe('driver.assigned', async () => {
    const ctx = await getReservationContext(reservationId);
    if (!ctx?.r?.driver_id || !ctx.d) return;
    const { r, v, u, d } = ctx;
    const contact = await driverContact(d, u);
    const rows = [
      { label: 'Réservation', value: `#${r.id}` },
      { label: 'Période', value: `${fmtDt(r.start_at)} → ${fmtDt(r.end_at)}` },
      { label: 'Départ', value: r.destination || '—' },
      { label: 'Motif', value: r.purpose || '—' },
      { label: 'Véhicule', value: vehicleLabel(v) },
      u ? { label: 'Demandeur', value: personName(u) } : null,
    ].filter(Boolean);
    if (contact.user_id) {
      await createNotification({
        user_id: contact.user_id,
        type: 'action',
        title: 'Nouvelle mission attribuée',
        message: `La réservation #${r.id} vous a été affectée${v ? ` (${vehicleLabel(v)})` : ''} du ${fmtDt(r.start_at)} au ${fmtDt(r.end_at)}.`,
        link: '/reservations',
        meta: { reservation_id: r.id, driver_id: d.id },
      });
    }
    if (contact.email) {
      await buildAndSend({
        to: contact.email,
        subject: `Nouvelle mission attribuée — Réservation #${r.id}`,
        title: 'Nouvelle mission attribuée',
        intro: `Bonjour ${contact.first_name || ''}, une réservation vient de vous être affectée.`,
        rows,
        footerNote: 'Consultez la page « Mes réservations » pour voir le détail de votre mission et son contrat.',
      });
    }
  });
}

export async function onReservationValidated(reservationId, actorUserId) {
  return safe('reservation.validated', async () => {
    let invoiceId = null;
    let invoiceCreated = false;
    if (autoInvoiceEnabled()) {
      invoiceId = await safe('reservation.auto_invoice', async () => {
        const existing = await Invoice.findOne({ reservation_id: Number(reservationId) }).lean();
        if (existing) return existing.id;
        try {
          const id = await createInvoice(null, Number(reservationId), actorUserId ?? null, {});
          invoiceCreated = Boolean(id);
          return id;
        } catch (e) {
          const ex = await Invoice.findOne({ reservation_id: Number(reservationId) }).lean();
          return ex?.id || null;
        }
      });
    }
    const ctx = await getReservationContext(reservationId);
    if (!ctx) return { invoiceId };
    const { r, u, v, d, inv } = ctx;
    const invoice = inv || (invoiceId ? await Invoice.findOne({ id: invoiceId }).lean() : null);
    if (u?.id) {
      await createNotification({
        user_id: u.id,
        type: 'success',
        title: 'Réservation validée',
        message: `Votre réservation #${r.id} est validée${invoice ? ` · facture ${invoice.number || '#' + invoice.id}` : ''}.`,
        link: '/reservations',
        meta: { reservation_id: r.id, invoice_id: invoice?.id || null },
      });
    }
    if (invoiceCreated && invoice?.id) {
      await safe('invoice.notify', async () => {
        if (u?.id) await createNotification({ user_id: u.id, type: 'billing', title: 'Facture générée', message: `Facture ${invoice.number || '#' + invoice.id} générée automatiquement (${fmtMoney(invoice.total)}).`, link: '/invoices', meta: { invoice_id: invoice.id } });
      });
    }
    if (u?.email) {
      await buildAndSend({
        to: u.email,
        subject: `Réservation validée #${r.id}`,
        title: 'Réservation validée',
        intro: `Bonjour ${u.first_name || ''}, votre réservation a été validée.`,
        rows: [
          { label: 'Réservation', value: `#${r.id}` },
          { label: 'Période', value: `${fmtDt(r.start_at)} → ${fmtDt(r.end_at)}` },
          { label: 'Destination', value: r.destination || '—' },
          { label: 'Véhicule', value: vehicleLabel(v) },
          d ? { label: 'Conducteur', value: personName(d) } : null,
          invoice ? { label: 'Facture', value: `${invoice.number || '#' + invoice.id} — ${fmtMoney(invoice.total)} (${invoice.status})` } : null,
        ].filter(Boolean),
        footerNote: 'Le contrat de mise à disposition est disponible dans votre espace. Merci de vérifier les détails avant le départ.',
      });
    }
    return { invoiceId: invoice?.id || invoiceId };
  });
}

export async function onReservationRejected(reservationId, reason) {
  return safe('reservation.rejected', async () => {
    const ctx = await getReservationContext(reservationId);
    if (!ctx) return;
    const { r, u, v } = ctx;
    if (u?.id) await createNotification({ user_id: u.id, type: 'warning', title: 'Réservation refusée', message: `Votre demande #${r.id} a été refusée${reason || r.rejection_reason ? ` : ${reason || r.rejection_reason}` : ''}.`, link: '/reservations', meta: { reservation_id: r.id } });
    if (u?.email) {
      await buildAndSend({
        to: u.email,
        subject: `Réservation refusée #${r.id}`,
        title: 'Réservation refusée',
        intro: `Bonjour ${u.first_name || ''}, votre demande de réservation n'a pas pu être validée.`,
        rows: [
          { label: 'Réservation', value: `#${r.id}` },
          { label: 'Période', value: `${fmtDt(r.start_at)} → ${fmtDt(r.end_at)}` },
          { label: 'Véhicule souhaité', value: vehicleLabel(v) },
          { label: 'Motif du refus', value: reason || r.rejection_reason || '—' },
        ],
        footerNote: 'Vous pouvez soumettre une nouvelle demande avec d’autres dates ou un autre véhicule.',
      });
    }
  });
}

export async function onReservationCancelled(reservationId) {
  return safe('reservation.cancelled', async () => {
    const ctx = await getReservationContext(reservationId);
    if (!ctx) return;
    const { r, u } = ctx;
    if (u?.id) await createNotification({ user_id: u.id, type: 'warning', title: 'Réservation annulée', message: `La réservation #${r.id} a été annulée.`, link: '/reservations', meta: { reservation_id: r.id } });
    const dc = await driverContact(ctx.d, u);
    if (dc.user_id) await createNotification({ user_id: dc.user_id, type: 'warning', title: 'Mission annulée', message: `La réservation #${r.id} qui vous était affectée a été annulée.`, link: '/reservations', meta: { reservation_id: r.id } });
    if (dc.email) {
      await buildAndSend({
        to: dc.email,
        subject: `Mission annulée — Réservation #${r.id}`,
        title: 'Mission annulée',
        intro: `Bonjour ${dc.first_name || ''}, la réservation qui vous était affectée a été annulée.`,
        rows: [
          { label: 'Réservation', value: `#${r.id}` },
          { label: 'Période', value: `${fmtDt(r.start_at)} → ${fmtDt(r.end_at)}` },
          { label: 'Destination', value: r.destination || '—' },
        ],
      });
    }
    if (u?.email) {
      await buildAndSend({
        to: u.email,
        subject: `Réservation annulée #${r.id}`,
        title: 'Réservation annulée',
        intro: `Bonjour ${u.first_name || ''}, la réservation #${r.id} a été annulée.`,
        rows: [
          { label: 'Période', value: `${fmtDt(r.start_at)} → ${fmtDt(r.end_at)}` },
          { label: 'Destination', value: r.destination || '—' },
        ],
      });
    }
  });
}

export async function onInvoiceCreated(invoiceId) {
  return safe('invoice.created', async () => {
    const inv = await Invoice.findOne({ id: Number(invoiceId) }).lean();
    if (!inv) return;
    const ctx = await getReservationContext(inv.reservation_id);
    if (!ctx) return;
    const { r, u } = ctx;
    if (u?.id) await createNotification({ user_id: u.id, type: 'billing', title: 'Facture émise', message: `Facture ${inv.number || '#' + inv.id} émise (${fmtMoney(inv.total)}).`, link: '/invoices', meta: { invoice_id: inv.id, reservation_id: r.id } });
    if (u?.email) {
      await buildAndSend({
        to: u.email,
        subject: `Facture ${inv.number || '#' + inv.id} émise`,
        title: 'Nouvelle facture',
        intro: `Bonjour ${u.first_name || ''}, une facture a été générée pour votre réservation.`,
        rows: [
          { label: 'Facture', value: inv.number || `#${inv.id}` },
          { label: 'Réservation', value: `#${r.id}` },
          { label: 'Montant total', value: fmtMoney(inv.total) },
          { label: 'Statut', value: inv.status || '—' },
        ],
        footerNote: 'Vous pouvez consulter et télécharger la facture depuis votre espace Facturation.',
      });
    }
  });
}

function isValidatedPayment(p) { return p?.status === 'validated' || !p?.status; }

async function getPaymentContext(paymentId) {
  const p = await Payment.findOne({ id: Number(paymentId) }).lean();
  if (!p) return null;
  const inv = await Invoice.findOne({ id: p.invoice_id }).lean();
  if (!inv) return null;
  const ctx = await getReservationContext(inv.reservation_id);
  if (!ctx) return { p, inv };
  const payments = await Payment.find({ invoice_id: inv.id }).lean();
  const paid = payments.reduce((s, x) => s + (isValidatedPayment(x) ? Number(x.amount || 0) : 0), 0);
  const balance = Math.max(0, Number(inv.total || 0) - paid);
  return { ...ctx, p, inv, paid, balance };
}

export async function onPaymentRecorded(paymentId) {
  return safe('payment.recorded', async () => {
    const data = await getPaymentContext(paymentId);
    if (!data?.p || !data?.inv) return;
    const { p, inv, r, u, balance } = data;
    if (u?.id) await createNotification({ user_id: u.id, type: 'billing', title: 'Paiement validé', message: `Reçu ${p.receipt_number || '#' + p.id} : ${fmtMoney(p.amount)} validé, solde ${fmtMoney(balance)}.`, link: '/invoices', meta: { payment_id: p.id, invoice_id: inv.id } });
    if (u?.email) {
      await buildAndSend({
        to: u.email,
        subject: `Reçu de paiement ${p.receipt_number || '#' + p.id}`,
        title: 'Paiement validé',
        intro: `Bonjour ${u?.first_name || ''}, votre paiement a été validé et enregistré.`,
        rows: [
          { label: 'Reçu', value: p.receipt_number || `#${p.id}` },
          { label: 'Facture', value: inv.number || `#${inv.id}` },
          { label: 'Montant payé', value: fmtMoney(p.amount) },
          { label: 'Méthode', value: p.method || '—' },
          { label: 'Référence', value: p.reference || '—' },
          { label: 'Solde restant', value: fmtMoney(balance) },
          r ? { label: 'Réservation', value: `#${r.id}` } : null,
        ].filter(Boolean),
        footerNote: 'Le reçu détaillé est disponible dans votre espace Facturation.',
      });
    }
  });
}

export async function onPaymentSubmitted(paymentId) {
  return safe('payment.submitted', async () => {
    const data = await getPaymentContext(paymentId);
    if (!data?.p || !data?.inv) return;
    const { p, inv, r, u } = data;
    if (u?.id) await createNotification({ user_id: u.id, type: 'info', title: 'Paiement envoyé', message: `Votre paiement de ${fmtMoney(p.amount)} pour la facture ${inv.number || '#' + inv.id} est en attente de validation.`, link: '/invoices', meta: { payment_id: p.id, invoice_id: inv.id } });
    await notifyUsersByRoles(['admin'], {
      type: 'action',
      title: 'Paiement à valider',
      message: `Paiement de ${fmtMoney(p.amount)} (réf. ${p.reference || '—'}) soumis par ${personName(u)} pour la facture ${inv.number || '#' + inv.id}.`,
      link: '/invoices',
      meta: { payment_id: p.id, invoice_id: inv.id },
    });
    if (u?.email) {
      await buildAndSend({
        to: u.email,
        subject: `Paiement en attente de validation — Facture ${inv.number || '#' + inv.id}`,
        title: 'Paiement envoyé',
        intro: `Bonjour ${u?.first_name || ''}, nous avons bien reçu votre déclaration de paiement. Il sera validé par un administrateur après vérification.`,
        rows: [
          { label: 'Facture', value: inv.number || `#${inv.id}` },
          { label: 'Montant', value: fmtMoney(p.amount) },
          { label: 'Numéro de transaction', value: p.reference || '—' },
          { label: 'Statut', value: 'En attente de validation' },
          r ? { label: 'Réservation', value: `#${r.id}` } : null,
        ].filter(Boolean),
        footerNote: 'Vous serez notifié dès que le paiement sera validé.',
      });
    }
  });
}

export async function onPaymentValidated(paymentId) {
  return onPaymentRecorded(paymentId);
}

export async function onPaymentRejected(paymentId, reason) {
  return safe('payment.rejected', async () => {
    const data = await getPaymentContext(paymentId);
    if (!data?.p || !data?.inv) return;
    const { p, inv, r, u } = data;
    if (u?.id) await createNotification({ user_id: u.id, type: 'warning', title: 'Paiement rejeté', message: `Votre paiement de ${fmtMoney(p.amount)} pour la facture ${inv.number || '#' + inv.id} a été rejeté${reason ? ` : ${reason}` : ''}.`, link: '/invoices', meta: { payment_id: p.id, invoice_id: inv.id } });
    if (u?.email) {
      await buildAndSend({
        to: u.email,
        subject: `Paiement rejeté — Facture ${inv.number || '#' + inv.id}`,
        title: 'Paiement rejeté',
        intro: `Bonjour ${u?.first_name || ''}, votre déclaration de paiement n’a pas pu être validée.`,
        rows: [
          { label: 'Facture', value: inv.number || `#${inv.id}` },
          { label: 'Montant', value: fmtMoney(p.amount) },
          { label: 'Numéro de transaction', value: p.reference || '—' },
          { label: 'Motif', value: reason || '—' },
          r ? { label: 'Réservation', value: `#${r.id}` } : null,
        ].filter(Boolean),
        footerNote: 'Vous pouvez soumettre un nouveau paiement avec un numéro de transaction valide.',
      });
    }
  });
}

export async function onReservationStarted(reservationId) {
  return safe('reservation.started', async () => {
    const ctx = await getReservationContext(reservationId);
    if (!ctx) return;
    const { r, u, v, d } = ctx;
    const dc = await driverContact(d, u);
    const staffEmails = (await emailsForRoles(['admin', 'manager']))
      .filter((email) => email !== u?.email && email !== dc.email);

    // Notifications in-app : demandeur, conducteur affecté et personnel.
    if (u?.id) await createNotification({ user_id: u.id, type: 'info', title: 'Mission démarrée', message: `Départ enregistré pour la réservation #${r.id} (${vehicleLabel(v)}).`, link: '/reservations', meta: { reservation_id: r.id } });
    if (dc.user_id) await createNotification({ user_id: dc.user_id, type: 'info', title: 'Mission à effectuer', message: `La mission #${r.id} (${vehicleLabel(v)}) a démarré.`, link: '/reservations', meta: { reservation_id: r.id } });
    await notifyUsersByRoles(['admin', 'manager'], {
      type: 'info',
      title: 'Mission démarrée',
      message: `La réservation #${r.id} (${vehicleLabel(v)}) vient de démarrer.`,
      link: '/reservations',
      meta: { reservation_id: r.id },
    });

    const rows = [
      { label: 'Réservation', value: `#${r.id}` },
      { label: 'Véhicule', value: vehicleLabel(v) },
      { label: 'Destination', value: r.destination || '—' },
      { label: 'Départ', value: fmtDt(r.start_at) },
      d ? { label: 'Conducteur', value: personName(d) } : null,
    ].filter(Boolean);

    const sends = [];
    if (dc.email) sends.push(buildAndSend({
      to: dc.email,
      subject: `Mission démarrée — Réservation #${r.id}`,
      title: 'Départ de mission',
      intro: `Bonjour ${dc.first_name || ''}, la mission qui vous est affectée a démarré.`,
      rows,
      footerNote: 'Bonne route. Retrouvez le détail de votre mission dans votre espace.',
    }));
    if (u?.email) sends.push(buildAndSend({
      to: u.email,
      subject: `Mission démarrée — Réservation #${r.id}`,
      title: 'Départ de mission enregistré',
      intro: `Bonjour ${u.first_name || ''}, le départ de votre réservation a été enregistré.`,
      rows,
      footerNote: 'Vous serez informé(e) de la fin de la mission.',
    }));
    if (staffEmails.length) sends.push(buildAndSend({
      to: staffEmails,
      subject: `Mission démarrée — Réservation #${r.id}`,
      title: 'Suivi opérationnel : départ de mission',
      intro: 'Une mission vient de démarrer sur le parc automobile.',
      rows,
      footerNote: 'Consultez le tableau de bord pour suivre son avancement.',
    }));
    await Promise.all(sends);
  });
}

export async function onReservationCompleted(reservationId) {
  return safe('reservation.completed', async () => {
    const ctx = await getReservationContext(reservationId);
    if (!ctx) return;
    const { r, u, v, d, inv } = ctx;
    const dc = await driverContact(d, u);
    const staffEmails = (await emailsForRoles(['admin', 'manager']))
      .filter((email) => email !== u?.email && email !== dc.email);
    const distance = (r.mileage_start != null && r.mileage_end != null)
      ? `${Number(r.mileage_end - r.mileage_start).toLocaleString('fr-FR')} km` : null;

    // Notifications in-app : demandeur, conducteur affecté et personnel.
    if (u?.id) await createNotification({ user_id: u.id, type: 'success', title: 'Mission terminée', message: `La réservation #${r.id} est clôturée.`, link: '/reservations', meta: { reservation_id: r.id } });
    if (dc.user_id) await createNotification({ user_id: dc.user_id, type: 'success', title: 'Mission terminée', message: `La mission #${r.id} qui vous était affectée est clôturée.`, link: '/reservations', meta: { reservation_id: r.id } });
    await notifyUsersByRoles(['admin', 'manager'], {
      type: 'success',
      title: 'Mission terminée',
      message: `La réservation #${r.id} (${vehicleLabel(v)}) est clôturée${distance ? ` · ${distance} parcourus` : ''}.`,
      link: '/reservations',
      meta: { reservation_id: r.id },
    });

    const rows = [
      { label: 'Réservation', value: `#${r.id}` },
      { label: 'Période', value: `${fmtDt(r.start_at)} → ${fmtDt(r.end_at)}` },
      { label: 'Véhicule', value: vehicleLabel(v) },
      d ? { label: 'Conducteur', value: personName(d) } : null,
      distance ? { label: 'Distance parcourue', value: distance } : null,
      inv ? { label: 'Facture', value: `${inv.number || '#' + inv.id} — ${fmtMoney(inv.total)} (${inv.status})` } : null,
    ].filter(Boolean);

    const sends = [];
    if (dc.email) sends.push(buildAndSend({
      to: dc.email,
      subject: `Mission terminée — Réservation #${r.id}`,
      title: 'Mission terminée',
      intro: `Bonjour ${dc.first_name || ''}, la mission qui vous était affectée est clôturée. Merci.`,
      rows,
      footerNote: 'Votre disponibilité a été automatiquement rétablie.',
    }));
    if (u?.email) sends.push(buildAndSend({
      to: u.email,
      subject: `Mission terminée — Réservation #${r.id}`,
      title: 'Mission terminée',
      intro: `Bonjour ${u.first_name || ''}, votre mission est clôturée. Merci d'avoir utilisé notre service.`,
      rows,
      footerNote: inv ? 'Vérifiez le solde de votre facture dans votre espace Facturation.' : undefined,
    }));
    if (staffEmails.length) sends.push(buildAndSend({
      to: staffEmails,
      subject: `Mission terminée — Réservation #${r.id}`,
      title: 'Suivi opérationnel : fin de mission',
      intro: 'Une mission vient d\'être clôturée sur le parc automobile.',
      rows,
      footerNote: 'Le véhicule et le conducteur ont été libérés automatiquement.',
    }));
    await Promise.all(sends);
  });
}
