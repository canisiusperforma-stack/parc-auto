import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User, Role, Driver } from '../models/index.js';
import { signToken } from '../middlewares/auth.js';
import { HttpError, badRequest } from '../utils/httpError.js';
import { parseBody, str, email } from '../utils/validate.js';
import { insertRow, updateRow } from '../utils/sql.js';
import { buildAndSend } from '../services/email.js';
import { ensureDriverProfile } from '../services/driverProfiles.js';

const DUMMY_HASH = bcrypt.hashSync('dummy-password', 10);

const publicUser = (u) => ({
  id: u.id,
  first_name: u.first_name,
  last_name: u.last_name,
  email: u.email,
  phone: u.phone ?? null,
  role: u.role,
  driver_id: u.driver_id ?? null,
  email_verified: u.email_verified ?? 1,
  active: u.active ?? 1,
});

export async function login(req, res) {
  const { email: mail, password } = parseBody(req.body, {
    email: email({ required: true }),
    password: str({ required: true, max: 200 }),
  });

  const user = await User.findOne({ email: mail }).lean();
  const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, 'Email ou mot de passe incorrect');

  if (!user.email_verified) {
    throw new HttpError(403, 'Votre compte n’est pas encore vérifié. Veuillez saisir le code reçu par email.', {
      code: 'EMAIL_NOT_VERIFIED',
      email: user.email,
    });
  }
  if (!user.active) throw new HttpError(401, 'Compte désactivé. Contactez un administrateur.');

  const role = await Role.findOne({ id: user.role_id }).lean();
  let driver = await Driver.findOne({ user_id: user.id }, { id: 1 }).lean();
  if (!driver && role?.name === 'driver') driver = await ensureDriverProfile(user);
  const driverId = role?.name === 'driver' ? (driver?.id ?? null) : null;
  res.json({ token: signToken(user.id), user: publicUser({ ...user, role: role?.name, driver_id: driverId }) });
}

function generateCode() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
}

async function sendVerificationCode(user, code) {
  await buildAndSend({
    to: user.email,
    subject: 'Code de vérification de votre compte',
    title: 'Vérification de votre compte',
    intro: `Bonjour ${user.first_name || ''}, utilisez le code ci-dessous pour valider la création de votre compte.`,
    rows: [
      { label: 'Code de vérification', value: code },
      { label: 'Validité', value: '15 minutes' },
    ],
    footerNote: 'Si vous n’êtes pas à l’origine de cette demande, vous pouvez ignorer cet email.',
  });
}

export async function register(req, res) {
  const data = parseBody(req.body, {
    first_name: str({ required: true, max: 80 }),
    last_name: str({ required: true, max: 80 }),
    email: email({ required: true }),
    phone: str({ max: 30 }),
    password: str({ required: true, min: 8, max: 72 }),
  });

  const existing = await User.findOne({ email: data.email }).lean();
  if (existing?.email_verified) throw badRequest('Un compte avec cet email existe déjà');
  if (existing && !existing.email_verified) {
    const code = generateCode();
    const expires = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    await User.updateOne(
      { id: existing.id },
      {
        $set: {
          first_name: data.first_name,
          last_name: data.last_name,
          phone: data.phone ?? null,
          password_hash: await bcrypt.hash(data.password, 10),
          verification_code: code,
          verification_expires_at: expires,
          updated_at: new Date().toISOString(),
        },
      },
    );
    await sendVerificationCode({ ...existing, ...data }, code);
    return res.status(200).json({ message: 'Un nouveau code de vérification a été envoyé à votre adresse email.', email: data.email });
  }

  const role = await Role.findOne({ name: 'user' }).lean();
  if (!role) throw new HttpError(500, 'Rôle utilisateur introuvable');

  const code = generateCode();
  const expires = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const now = new Date().toISOString();
  await insertRow(User, {
    role_id: role.id,
    first_name: data.first_name,
    last_name: data.last_name,
    email: data.email,
    password_hash: await bcrypt.hash(data.password, 10),
    phone: data.phone ?? null,
    active: 0,
    email_verified: 0,
    verification_code: code,
    verification_expires_at: expires,
    created_at: now,
    updated_at: now,
  });
  await sendVerificationCode(data, code);
  res.status(201).json({ message: 'Compte créé. Un code de vérification a été envoyé à votre adresse email.', email: data.email });
}

export async function verifyEmail(req, res) {
  const { email: mail, code } = parseBody(req.body, {
    email: email({ required: true }),
    code: str({ required: true, min: 6, max: 6 }),
  });
  const user = await User.findOne({ email: mail }).lean();
  if (!user) throw badRequest('Compte introuvable');
  if (user.email_verified) {
    return res.json({ message: 'Compte déjà vérifié. Vous pouvez vous connecter.' });
  }
  if (!user.verification_code || !user.verification_expires_at) throw badRequest('Aucun code de vérification actif. Demandez un nouveau code.');
  if (String(user.verification_code) !== String(code).trim()) throw badRequest('Code de vérification incorrect');
  if (new Date(user.verification_expires_at).getTime() < Date.now()) throw badRequest('Code expiré. Demandez un nouveau code.');

  await User.updateOne(
    { id: user.id },
    { $set: { email_verified: 1, active: 1, verification_code: null, verification_expires_at: null, updated_at: new Date().toISOString() } },
  );
  const updated = await User.findOne({ id: user.id }).lean();
  const role = await Role.findOne({ id: updated.role_id }).lean();
  let driver = await Driver.findOne({ user_id: updated.id }, { id: 1 }).lean();
  if (!driver && role?.name === 'driver') driver = await ensureDriverProfile(updated);
  const driverId = role?.name === 'driver' ? (driver?.id ?? null) : null;
  res.json({
    message: 'Compte vérifié avec succès.',
    token: signToken(updated.id),
    user: publicUser({ ...updated, role: role?.name, driver_id: driverId }),
  });
}

export async function resendVerification(req, res) {
  const { email: mail } = parseBody(req.body, { email: email({ required: true }) });
  const user = await User.findOne({ email: mail }).lean();
  if (!user) return res.json({ message: 'Si un compte correspond, un nouveau code a été envoyé.' });
  if (user.email_verified) return res.json({ message: 'Ce compte est déjà vérifié. Vous pouvez vous connecter.' });
  const code = generateCode();
  const expires = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  await User.updateOne({ id: user.id }, { $set: { verification_code: code, verification_expires_at: expires, updated_at: new Date().toISOString() } });
  await sendVerificationCode(user, code);
  res.json({ message: 'Un nouveau code de vérification a été envoyé.' });
}

export function me(req, res) {
  res.json(publicUser(req.user));
}

export async function updateProfile(req, res) {
  const data = parseBody(
    req.body,
    { first_name: str({ max: 80, required: true }), last_name: str({ max: 80, required: true }), phone: str({ max: 30 }) },
    { partial: true },
  );
  await updateRow(User, req.user.id, data);
  res.json(publicUser({ ...req.user, ...data }));
}

export async function changePassword(req, res) {
  const { current_password, new_password } = parseBody(req.body, {
    current_password: str({ required: true, max: 200 }),
    new_password: str({ required: true, min: 8, max: 72 }),
  });

  const row = await User.findOne({ id: req.user.id }, { password_hash: 1 }).lean();
  if (!row || !(await bcrypt.compare(current_password, row.password_hash))) {
    throw badRequest('Mot de passe actuel incorrect');
  }
  await User.updateOne({ id: req.user.id }, { $set: { password_hash: await bcrypt.hash(new_password, 10) } });
  res.json({ message: 'Mot de passe modifié' });
}

export function logout(_req, res) {
  res.status(204).end();
}

function googleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new HttpError(503, "L'authentification Google n'est pas configurée");
  return { clientId, clientSecret };
}

function frontendBase() {
  return (process.env.FRONTEND_URL || (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',')[0] || 'http://localhost:5173').replace(/\/$/, '');
}

function signGoogleState(payload = {}) {
  return jwt.sign({ ...payload, purpose: 'google_oauth' }, process.env.JWT_SECRET, { expiresIn: '10m' });
}

function verifyGoogleState(state) {
  try {
    const data = jwt.verify(String(state || ''), process.env.JWT_SECRET);
    if (data?.purpose !== 'google_oauth') throw new Error('bad purpose');
    return data;
  } catch {
    throw badRequest('Session Google invalide ou expirée. Réessayez.');
  }
}

export async function googleAuth(req, res) {
  const { clientId } = googleConfig();
  const callbackUrl = process.env.GOOGLE_CALLBACK_URL || `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
  const state = signGoogleState({ r: Math.random().toString(36).slice(2) });
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl,
    response_type: 'code',
    scope: 'openid email profile',
    prompt: 'select_account',
    access_type: 'online',
    state,
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}

async function exchangeGoogleCode(code, redirectUri) {
  const { clientId, clientSecret } = googleConfig();
  const body = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  });
  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.access_token) {
    throw new HttpError(401, data.error_description || data.error || 'Échec de l’authentification Google');
  }
  const profileResp = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${data.access_token}` },
  });
  const profile = await profileResp.json().catch(() => ({}));
  if (!profileResp.ok || !profile.email) {
    throw new HttpError(401, 'Impossible de récupérer le profil Google');
  }
  return profile;
}

export async function googleCallback(req, res) {
  const base = frontendBase();
  try {
    if (req.query.error) {
      return res.redirect(`${base}/login?oauth_error=${encodeURIComponent(String(req.query.error_description || req.query.error))}`);
    }
    const state = req.query.state;
    const code = req.query.code;
    if (!state || !code) throw badRequest('Réponse Google invalide');
    verifyGoogleState(state);

    const callbackUrl = process.env.GOOGLE_CALLBACK_URL || `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
    const profile = await exchangeGoogleCode(String(code), callbackUrl);
    const mail = String(profile.email || '').toLowerCase().trim();
    if (!mail) throw badRequest('Email Google introuvable');

    let user = await User.findOne({ email: mail }).lean();
    const now = new Date().toISOString();
    if (user) {
      const updates = { updated_at: now };
      if (!user.email_verified) {
        updates.email_verified = 1;
        updates.active = 1;
        updates.verification_code = null;
        updates.verification_expires_at = null;
      }
      if (!user.first_name && profile.given_name) updates.first_name = String(profile.given_name).slice(0, 80);
      if (!user.last_name && profile.family_name) updates.last_name = String(profile.family_name).slice(0, 80);
      if (Object.keys(updates).length > 1) await User.updateOne({ id: user.id }, { $set: updates });
      user = await User.findOne({ id: user.id }).lean();
    } else {
      const role = await Role.findOne({ name: 'user' }).lean();
      if (!role) throw new HttpError(500, 'Rôle utilisateur introuvable');
      const password_hash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
      const id = await insertRow(User, {
        role_id: role.id,
        first_name: String(profile.given_name || 'Utilisateur').slice(0, 80),
        last_name: String(profile.family_name || 'Google').slice(0, 80),
        email: mail,
        password_hash,
        phone: null,
        active: 1,
        email_verified: 1,
        verification_code: null,
        verification_expires_at: null,
        created_at: now,
        updated_at: now,
      });
      user = await User.findOne({ id }).lean();
    }

    if (!user.active) {
      return res.redirect(`${base}/login?oauth_error=${encodeURIComponent('Compte désactivé. Contactez un administrateur.')}`);
    }

    const token = signToken(user.id);
    return res.redirect(`${base}/auth/google/callback?token=${encodeURIComponent(token)}`);
  } catch (err) {
    const msg = err?.message || 'Erreur lors de la connexion Google';
    return res.redirect(`${base}/login?oauth_error=${encodeURIComponent(msg)}`);
  }
}