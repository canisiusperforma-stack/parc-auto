import app from './app.js';
import { connectDB } from './config/db.js';
import { ensureAllDriverProfiles } from './services/driverProfiles.js';
import { runPaymentDeadlineReminders } from './services/paymentReminders.js';

const port = Number(process.env.PORT) || 5000;

try {
  await connectDB();
} catch (err) {
  console.error(`Connexion MongoDB impossible (${err.message}). MongoDB est-il démarré ?`);
  process.exit(1);
}

// Répare les comptes « driver » créés avant la synchronisation automatique.
await ensureAllDriverProfiles().catch((err) => console.error('[drivers] réparation des profils impossible:', err?.message || err));

// Rappels de paiement déclenchés par la date locale de l'ordinateur :
// au démarrage puis toutes les 5 minutes (réactif pour la simulation).
const checkPaymentReminders = async () => {
  try {
    const res = await runPaymentDeadlineReminders();
    if (res.reminders) console.log(`[reminders] ${res.reminders} rappel(s) de paiement le ${res.date} · ${res.emails_sent} email(s) envoyé(s) · ${res.emails_failed} échec(s)`);
    for (const e of res.email_errors || []) console.error(`[reminders] email non envoyé: ${e}`);
  } catch (err) {
    console.error('[reminders] échec du scan automatique:', err?.message || err);
  }
};
await checkPaymentReminders();
setInterval(checkPaymentReminders, 5 * 60 * 1000).unref();

app.listen(port, () => console.log(`API parc automobile sur http://localhost:${port}/api`));
