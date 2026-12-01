import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { errorMessage } from '../../services/api.js';
import useForm from '../../hooks/useForm.js';
import useTheme from '../../hooks/useTheme.js';
import { Alert, Field } from '../../components/ui.jsx';
import { Icon } from '../../components/Icons.jsx';

function GoogleButton({ label = 'Continuer avec Google' }) {
  return (
    <a href="/api/auth/google" className="btn btn-google btn-block">
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.223 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
        <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
      </svg>
      {label}
    </a>
  );
}

export { GoogleButton };

const FEATURES = [
  { icon: 'calendar', title: 'Réservations en ligne', text: 'Demandez un véhicule, suivez la validation et le départ en mission.' },
  { icon: 'wrench', title: 'Entretiens et échéances', text: 'Assurance, contrôle technique, permis : rien ne passe entre les mailles.' },
  { icon: 'receipt', title: 'Contrats, factures et reçus', text: 'Documents prêts à imprimer, paiements suivis jusqu’au dernier ariary.' },
];

export default function Login() {
  const { user, login } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { values, bind } = useForm({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  useEffect(() => {
    const oauthError = searchParams.get('oauth_error');
    if (oauthError) {
      setError(oauthError);
      searchParams.delete('oauth_error');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  if (user) return <Navigate to="/app" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(values.email, values.password);
      navigate(location.state?.from?.pathname || '/app', { replace: true });
    } catch (err) {
      const details = err?.response?.data?.details;
      if (details?.code === 'EMAIL_NOT_VERIFIED') {
        navigate('/verify-email', { replace: true, state: { email: details.email || values.email } });
        return;
      }
      setError(errorMessage(err));
    } finally {
      setBusy(false);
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
          <h2>Votre parc automobile, <span>simplement géré.</span></h2>
          <p>Réservez, validez, suivez et facturez au même endroit.</p>
          <ul className="hero-features">
            {FEATURES.map((f) => (
              <li key={f.icon}>
                <span className="feature-icon"><Icon name={f.icon} size={20} /></span>
                <div><strong>{f.title}</strong><span>{f.text}</span></div>
              </li>
            ))}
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
            <h1>Connexion</h1>
            <p className="muted">Heureux de vous revoir. Connectez-vous pour gérer et réserver les véhicules du parc.</p>
          </div>

          <Alert>{error}</Alert>

          <Field label="Adresse email" icon="mail">
            <input type="email" autoComplete="username" required autoFocus placeholder="vous@exemple.mg" {...bind('email')} />
          </Field>

          <Field label="Mot de passe" icon="lock">
            <>
              <input
                className="pw-input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                placeholder="Votre mot de passe"
                onKeyUp={(e) => setCapsLock(e.getModifierState('CapsLock'))}
                onBlur={() => setCapsLock(false)}
                {...bind('password')}
              />
              <button
                type="button"
                className="pw-toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                aria-pressed={showPassword}
              >
                <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
              </button>
            </>
          </Field>
          {capsLock && <div className="caps-hint" role="status"><Icon name="alert" size={15} />Verrouillage majuscules activé</div>}

          <button className="btn btn-primary btn-block btn-lg login-submit" disabled={busy}>
            {busy ? <span className="spinner" /> : null}
            {busy ? 'Connexion…' : <>Se connecter<Icon name="arrowRight" size={18} /></>}
          </button>

          <div className="auth-divider"><span>ou</span></div>
          <GoogleButton />

          <p className="muted" style={{ textAlign: 'center', margin: 0 }}>
            Pas encore de compte ? <Link to="/register"><strong>Créer un compte</strong></Link>
          </p>
        </form>
      </main>
    </div>
  );
}
