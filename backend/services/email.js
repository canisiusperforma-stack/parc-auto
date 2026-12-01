import nodemailer from 'nodemailer';
import { appendFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { getOrg } from './settings.js';

// Outbox local : conserve les emails simulés ou refusés pour pouvoir les
// consulter pendant une démonstration (quota SMTP atteint, serveur non configuré…).
const OUTBOX_FILE = path.join(process.cwd(), 'uploads', 'email-outbox.jsonl');

async function saveToOutbox(entry) {
  try {
    await mkdir(path.dirname(OUTBOX_FILE), { recursive: true });
    await appendFile(OUTBOX_FILE, `${JSON.stringify({ ...entry, created_at: new Date().toISOString() })}\n`, 'utf8');
  } catch (err) {
    console.error('[email] outbox indisponible:', err?.message || err);
  }
}

export async function readOutbox(limit = 20) {
  try {
    const text = await readFile(OUTBOX_FILE, 'utf8');
    return text.split('\n').filter(Boolean).map((line) => {
      try { return JSON.parse(line); } catch { return null; }
    }).filter(Boolean).slice(-Math.min(100, Math.max(1, Number(limit) || 20))).reverse();
  } catch {
    return [];
  }
}

let transporter = null;
let transportMode = 'unconfigured'; // unconfigured | smtp | json

function buildTransporter() {
  const host = process.env.SMTP_HOST;
  if (host) {
    return nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  // Fallback: JSON transport (no real delivery) so automation works in dev/test without SMTP.
  return nodemailer.createTransport({ jsonTransport: true });
}

function getTransporter() {
  if (transporter) return transporter;
  transporter = buildTransporter();
  transportMode = process.env.SMTP_HOST ? 'smtp' : 'json';
  return transporter;
}

export function emailEnabled() {
  return Boolean(process.env.SMTP_HOST);
}

export async function sendMail({ to, subject, text, html }) {
  const recipients = Array.isArray(to) ? to.filter(Boolean) : [to].filter(Boolean);
  const unique = [...new Set(recipients.map((r) => String(r).trim()).filter(Boolean))];
  if (!unique.length) return { ok: false, skipped: true, reason: 'no-recipient' };

  const from = process.env.MAIL_FROM || 'Parc Auto <noreply@parc-auto.local>';
  const t = getTransporter();
  try {
    const info = await t.sendMail({ from, to: unique.join(', '), subject, text, html });
    const simulated = transportMode !== 'smtp';
    const preview = (!simulated && /ethereal/i.test(process.env.SMTP_HOST || ''))
      ? nodemailer.getTestMessageUrl(info) : null;
    if (simulated) {
      console.log(`[email][simulated] to=${unique.join(',')} subject="${subject}"`);
      await saveToOutbox({ to: unique, subject, text, status: 'simulated' });
    } else {
      console.log(`[email] sent to=${unique.join(',')} subject="${subject}" id=${info.messageId || ''}${preview ? ` preview=${preview}` : ''}`);
    }
    return { ok: true, simulated, messageId: info.messageId || null, preview };
  } catch (err) {
    const error = err?.message || String(err);
    console.error('[email] send failed:', error);
    await saveToOutbox({ to: unique, subject, text, status: 'failed', error });
    return { ok: false, error };
  }
}

function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function layout(org, title, intro, rows = [], footerNote = '') {
  const orgName = org?.org_name || 'Parc Auto';
  const lines = rows.filter(Boolean).map((r) => `<tr><td style="padding:6px 10px;border:1px solid #e5e7eb;color:#374151"><b>${escapeHtml(r.label)}</b></td><td style="padding:6px 10px;border:1px solid #e5e7eb">${escapeHtml(r.value)}</td></tr>`).join('');
  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#111827">
    <h2 style="margin:0 0 4px 0">${escapeHtml(orgName)}</h2>
    <div style="color:#6b7280;margin-bottom:16px">${escapeHtml(org?.org_address || '')}</div>
    <h3 style="margin:0 0 8px 0">${escapeHtml(title)}</h3>
    <p style="margin:0 0 12px 0">${escapeHtml(intro)}</p>
    ${lines ? `<table style="border-collapse:collapse;width:100%;margin:8px 0 16px 0">${lines}</table>` : ''}
    ${footerNote ? `<p style="color:#6b7280;font-size:13px">${escapeHtml(footerNote)}</p>` : ''}
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0" />
    <p style="color:#9ca3af;font-size:12px">Message automatique — ${escapeHtml(orgName)}${org?.org_phone ? ' · ' + escapeHtml(org.org_phone) : ''}${org?.org_email ? ' · ' + escapeHtml(org.org_email) : ''}</p>
  </div>`;
  const textParts = [orgName, title, '', intro, '', ...rows.filter(Boolean).map((r) => `${r.label}: ${r.value}`), '', footerNote].filter((x) => x !== undefined);
  return { html, text: textParts.join('\n') };
}

export async function buildAndSend({ to, subject, title, intro, rows, footerNote }) {
  const org = await getOrg(null).catch(() => ({}));
  const { html, text } = layout(org, title, intro, rows, footerNote);
  return sendMail({ to, subject, text, html });
}
