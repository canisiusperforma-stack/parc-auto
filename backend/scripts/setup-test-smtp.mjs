import 'dotenv/config';
import nodemailer from 'nodemailer';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Crée un compte SMTP de test gratuit (Ethereal) et met à jour backend/.env.
 * Les emails sont réellement « envoyés » et consultables dans une boîte web,
 * sans dépendre du quota Gmail. Nécessite une connexion Internet.
 */
console.log('Création d’un compte SMTP de test…');
let account;
try {
  account = await nodemailer.createTestAccount();
} catch (err) {
  console.error('Impossible de créer le compte de test :', err?.message || err);
  console.error('Vérifiez la connexion Internet, ou attendez la réinitialisation du quota Gmail.');
  process.exit(1);
}

const envPath = path.join(process.cwd(), '.env');
let content = '';
try { content = await readFile(envPath, 'utf8'); } catch { /* .env absent */ }

const values = {
  SMTP_HOST: account.smtp.host,
  SMTP_PORT: String(account.smtp.port),
  SMTP_SECURE: String(account.smtp.secure),
  SMTP_USER: account.user,
  SMTP_PASS: account.pass,
  MAIL_FROM: '"Parc Auto" <noreply@parc-auto.local>',
};

for (const [key, value] of Object.entries(values)) {
  const line = `${key}=${value}`;
  const re = new RegExp(`^${key}=.*$`, 'm');
  content = re.test(content) ? content.replace(re, line) : `${content.trimEnd()}\n${line}\n`;
}
await writeFile(envPath, content, 'utf8');

console.log('\nSMTP de test configuré dans backend/.env :');
console.log(`  Hôte  : ${account.smtp.host}:${account.smtp.port}`);
console.log(`  User  : ${account.user}`);
console.log(`  Pass  : ${account.pass}`);
console.log(`\nBoîte de réception web : ${account.web || 'https://ethereal.email'}`);
console.log('  Connectez-vous avec le user/pass ci-dessus pour voir les emails.');
console.log('\nRedémarrez l’API (npm start), puis rejouez la démonstration.');
