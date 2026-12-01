import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../../services/api.js';
import { tokenStore } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useTheme from '../../hooks/useTheme.js';
import { Alert, Field } from '../../components/ui.jsx';
import { Icon } from '../../components/Icons.jsx';

export default function VerifyEmail() {
  const { user, setUser } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const initialEmail = location.state?.email || '';
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState(initialEmail ? 'Un code à 6 chiffres a été envoyé à votre adresse email.' : '');
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  if (user) return <Navigate to="/app" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.post('/auth/verify-email', { email, code: code.trim() });
      if (res.data?.token) {
        tokenStore.set(res.data.token);
        setUser(res.data.user);
        navigate('/app', { replace: true });
        return;
      }
      setInfo(res.data?.message || 'Compte vérifié. Vous pouvez vous connecter.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    if (!email) return setError('Saisissez votre adresse email.');
    setResending(true);
    setError('');
    try {
      const res = await api.post('/auth/resend-verification', { email });
      setInfo(res.data?.message || 'Nouveau code envoyé.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="login-split">
      <aside className="login-hero">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
        <div className="hero-brand">
          <span className="brand-mark"><Icon name="car" size={20} /></span>
          <span>Parc<strong>Auto</strong></span>
        </div>
        <div className="hero-copy">
          <h2>Vérifiez votre email, <span>activez votre compte.</span></h2>
          <p>Nous avons envoyé un code de validation à 6 chiffres. Saisissez-le pour finaliser votre inscription.</p>
          <ul className="hero-features">
            <li><span className="feature-icon"><Icon name="mail" size={20} /></span><div><strong>Code à 6 chiffres</strong><span>Valable 15 minutes. Vous pouvez demander un nouveau code si besoin.</span></div></li>
            <li><span className="feature-icon"><Icon name="check" size={20} /></span><div><strong>Compte validé</strong><span>Une fois vérifié, vous pouvez vous connecter et accéder à l’espace client.</span></div></li>
          </ul>
        </div>
        <small className="hero-foot">Gestion du parc automobile</small>
      </aside>

      <main className="login-panel">
        <button type="button" className="icon-btn theme-btn login-theme" onClick={toggle} aria-label="Changer de thème">
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
        </button>

        <form className="login-form" onSubmit={onSubmit}>
          <div>
            <Link to="/" className="muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem', fontSize: '.9rem', marginBottom: '.5rem', textDecoration: 'none' }}>
              <Icon name="arrowLeft" size={16} /> Retour au site
            </Link>
            <h1>Vérification du compte</h1>
            <p className="muted">Entrez le code reçu par email pour activer votre compte.</p>
          </div>

          {info && <div className="alert alert-success"><Icon name="check" size={18} />{info}</div>}
          <Alert>{error}</Alert>

          <Field label="Adresse email *" icon="mail">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.mg" />
          </Field>
          <Field label="Code de vérification (6 chiffres) *">
            <input
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              style={{ letterSpacing: '0.3em', fontWeight: 700 }}
            />
          </Field>

          <button className="btn btn-primary btn-block btn-lg login-submit" disabled={busy || code.length !== 6}>
            {busy ? <span className="spinner" /> : null}
            {busy ? 'Vérification…' : <>Valider mon compte<Icon name="arrowRight" size={18} /></>}
          </button>

          <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-ghost" onClick={resend} disabled={resending}>
              {resending ? 'Envoi…' : 'Renvoyer le code'}
            </button>
            <Link to="/login" className="btn btn-ghost">Retour à la connexion</Link>
          </div>
        </form>
      </main>
    </div>
  );
}
