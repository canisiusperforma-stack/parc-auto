import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import api, { errorMessage } from '../../services/api.js';
import useForm from '../../hooks/useForm.js';
import useTheme from '../../hooks/useTheme.js';
import { Alert, Field } from '../../components/ui.jsx';
import { Icon } from '../../components/Icons.jsx';
import { GoogleButton } from './Login.jsx';

export default function Register() {
  const { user } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const { values, bind } = useForm({ first_name: '', last_name: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/app" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (values.password !== values.confirm) return setError('Les mots de passe ne correspondent pas.');
    setBusy(true);
    setError('');
    try {
      await api.post('/auth/register', {
        first_name: values.first_name,
        last_name: values.last_name,
        email: values.email,
        phone: values.phone || undefined,
        password: values.password,
      });
      navigate('/verify-email', { replace: true, state: { email: values.email } });
    } catch (err) {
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
          <h2>Créez votre compte, <span>accédez aux services.</span></h2>
          <p>Inscrivez-vous pour réserver des véhicules, suivre vos demandes et consulter vos documents.</p>
          <ul className="hero-features">
            <li><span className="feature-icon"><Icon name="mail" size={20} /></span><div><strong>Validation par email</strong><span>Un code à 6 chiffres vous sera envoyé pour activer votre compte.</span></div></li>
            <li><span className="feature-icon"><Icon name="shield" size={20} /></span><div><strong>Accès sécurisé</strong><span>Votre compte est validé avant toute connexion à l’espace client.</span></div></li>
            <li><span className="feature-icon"><Icon name="user" size={20} /></span><div><strong>Rôle attribué par l’admin</strong><span>Un administrateur pourra ajuster vos droits selon vos besoins.</span></div></li>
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
            <h1>Créer un compte</h1>
            <p className="muted">Renseignez vos informations. Un code de validation vous sera envoyé par email.</p>
          </div>

          <Alert>{error}</Alert>

          <div className="form-grid">
            <Field label="Prénom *"><input required {...bind('first_name')} /></Field>
            <Field label="Nom *"><input required {...bind('last_name')} /></Field>
          </div>
          <Field label="Adresse email *" icon="mail">
            <input type="email" autoComplete="email" required placeholder="vous@exemple.mg" {...bind('email')} />
          </Field>
          <Field label="Téléphone"><input {...bind('phone')} placeholder="Optionnel" /></Field>
          <Field label="Mot de passe * (8 caractères min.)" icon="lock">
            <input type="password" autoComplete="new-password" required minLength={8} placeholder="Créer un mot de passe" {...bind('password')} />
          </Field>
          <Field label="Confirmer le mot de passe *" icon="lock">
            <input type="password" autoComplete="new-password" required minLength={8} placeholder="Répétez le mot de passe" {...bind('confirm')} />
          </Field>

          <button className="btn btn-primary btn-block btn-lg login-submit" disabled={busy}>
            {busy ? <span className="spinner" /> : null}
            {busy ? 'Création…' : <>Créer mon compte<Icon name="arrowRight" size={18} /></>}
          </button>

          <div className="auth-divider"><span>ou</span></div>
          <GoogleButton label="S’inscrire avec Google" />

          <p className="muted" style={{ textAlign: 'center', margin: 0 }}>
            Déjà un compte ? <Link to="/login"><strong>Se connecter</strong></Link>
          </p>
        </form>
      </main>
    </div>
  );
}
