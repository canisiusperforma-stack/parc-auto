import { Invoice, Reservation, User, Notification } from '../models/index.js';
import { buildAndSend } from './email.js';
import { createNotification } from './notifications.js';
import { paymentDeadlineFor, round2, shiftDate } from './billing.js';

// Date de l'ordinateur (heure locale), pas UTC : c'est la date que voit l'utilisateur.
const localDate = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const fmtMoney = (n) => `${Number(n || 0).toLocaleString('fr-FR')} Ar`;

/**
 * Rappel de paiement : une fois par facture, dans la fenêtre située 2 jours avant
 * l'échéance jusqu'à l'échéance incluse (l'échéance = départ − 7 jours).
 *
 * La fenêtre (et non un jour exact) permet de rattraper un rappel si le serveur
 * n'était pas allumé le jour prévu, ou si la facture a été créée après ce jour —
 * typiquement une réservation créée à J−9 avec un départ à J : le rappel part
 * immédiatement tant que l'échéance n'est pas dépassée.
 * Le déclenchement utilise la date locale de l'ordinateur.
 */
export async function runPaymentDeadlineReminders() {
  const today = localDate();
  const result = { date: today, scanned: 0, reminders: 0, skipped: 0, emails_sent: 0, emails_failed: 0, email_errors: [] };

  const invoices = await Invoice.find({ status: { $in: ['unpaid', 'partial'] } }).lean();
  for (const inv of invoices) {
    result.scanned += 1;
    const reservation = await Reservation.findOne({ id: inv.reservation_id }).lean();
    const deadline = inv.payment_deadline || paymentDeadlineFor(reservation);
    const reminderDate = shiftDate(deadline, -2);
    // Fenêtre de rappel : de J−2 (relance prévue) jusqu'à J (échéance incluse).
    if (!deadline || !reminderDate || today < reminderDate || today > deadline) continue;

    const balance = Math.max(0, round2(Number(inv.total || 0) - Number(inv.paid_amount || 0)));
    if (!reservation || balance <= 0.005) { result.skipped += 1; continue; }
    const user = await User.findOne({ id: reservation.user_id }, { id: 1, first_name: 1, last_name: 1, email: 1 }).lean();
    if (!user) { result.skipped += 1; continue; }

    const key = `payment-deadline:${inv.id}:${deadline}`;
    // Un seul rappel par facture et par échéance, même si le scan tourne plusieurs fois.
    if (await Notification.exists({ user_id: user.id, 'meta.key': key })) { result.skipped += 1; continue; }

    await createNotification({
      user_id: user.id,
      type: 'billing',
      title: 'Rappel de paiement',
      message: `La facture ${inv.number || `#${inv.id}`} doit être réglée avant le ${deadline}. Solde restant : ${fmtMoney(balance)}.`,
      link: `/invoices/${inv.id}`,
      meta: { key, invoice_id: inv.id, reservation_id: reservation.id, deadline, balance },
    });

    if (user.email) {
      const mail = await buildAndSend({
        to: user.email,
        subject: `Rappel de paiement — Facture ${inv.number || `#${inv.id}`}`,
        title: 'Rappel de paiement',
        intro: `Bonjour ${user.first_name || ''}, un solde reste dû sur votre réservation #${reservation.id}.`,
        rows: [
          { label: 'Facture', value: inv.number || `#${inv.id}` },
          { label: 'Échéance de paiement', value: deadline },
          { label: 'Date de départ', value: String(reservation.start_at).slice(0, 10) },
          { label: 'Destination', value: reservation.destination || '—' },
          { label: 'Solde restant', value: fmtMoney(balance) },
        ],
        footerNote: 'Réglez la facture depuis votre espace Facturation avant l’échéance.',
      });
      if (mail?.ok) result.emails_sent += 1;
      else {
        result.emails_failed += 1;
        result.email_errors.push(`${user.email}: ${mail?.error || 'aucun destinataire'}`);
      }
    }
    result.reminders += 1;
  }
  return result;
}
