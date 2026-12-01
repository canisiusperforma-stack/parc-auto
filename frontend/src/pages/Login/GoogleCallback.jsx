import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api, { tokenStore } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Alert } from '../../components/ui.jsx';

export default function GoogleCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    const err = searchParams.get('oauth_error') || searchParams.get('error');
    if (err) {
      navigate(`/login?oauth_error=${encodeURIComponent(err)}`, { replace: true });
      return;
    }
    if (!token) {
      setError('Jeton de connexion manquant.');
      return;
    }
    tokenStore.set(token);
    api.get('/auth/me')
      .then((res) => {
        setUser(res.data);
        navigate('/app', { replace: true });
      })
      .catch(() => {
        tokenStore.clear();
        setError('Impossible de finaliser la connexion Google.');
      });
  }, [searchParams, navigate, setUser]);

  return (
    <div className="center-screen" style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', padding: '2rem' }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {error ? <Alert>{error}</Alert> : <p className="muted">Connexion avec Google en cours…</p>}
      </div>
    </div>
  );
}
