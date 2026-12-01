import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { Icon } from './Icons.jsx';
import { formatDateTime } from '../utils/format.js';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ notifications: [], unread: 0 });
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await api.get('/notifications', { params: { limit: 12 } });
      setData(res.data || { notifications: [], unread: 0 });
    } catch { /* ignore */ }
  };

  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const openPanel = async () => { setOpen((o) => !o); if (!open) await load(); };

  const markOne = async (n) => {
    try { await api.put(`/notifications/${n.id}/read`); } catch {}
    setData((d) => ({ notifications: d.notifications.map((x) => x.id === n.id ? { ...x, is_read: 1 } : x), unread: Math.max(0, d.unread - (n.is_read ? 0 : 1)) }));
    if (n.link) {
      setOpen(false);
      // Compatibilité avec les anciennes notifications stockées sans le préfixe /app.
      const to = n.link.startsWith('/app/') ? n.link : `/app${n.link.startsWith('/') ? '' : '/'}${n.link}`;
      navigate(to);
    }
  };
  const markAll = async () => {
    try { await api.put('/notifications/read-all'); } catch {}
    setData((d) => ({ notifications: d.notifications.map((x) => ({ ...x, is_read: 1 })), unread: 0 }));
  };

  return (
    <div className="notif-bell" ref={ref} style={{ position: 'relative' }}>
      <button type="button" className="icon-btn" onClick={openPanel} aria-label="Notifications" title="Notifications" style={{ position: 'relative' }}>
        <Icon name="bell" size={19} />
        {data.unread > 0 && (
          <span style={{ position: 'absolute', top: -2, right: -2, background: '#ef4444', color: '#fff', borderRadius: 999, fontSize: 10, lineHeight: '14px', minWidth: 14, padding: '0 4px', fontWeight: 700 }}>
            {data.unread > 99 ? '99+' : data.unread}
          </span>
        )}
      </button>
      {open && (
        <div className="card" style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 360, maxWidth: '90vw', zIndex: 60, padding: 0, overflow: 'hidden' }}>
          <header className="card-head" style={{ padding: '10px 12px', margin: 0 }}>
            <strong>Notifications</strong>
            {data.unread > 0 && <button className="btn btn-ghost btn-sm" onClick={markAll}>Tout marquer lu</button>}
          </header>
          <div style={{ maxHeight: 360, overflow: 'auto' }}>
            {!data.notifications?.length ? (
              <p className="muted" style={{ padding: 14, margin: 0 }}>Aucune notification.</p>
            ) : data.notifications.map((n) => (
              <button key={n.id} onClick={() => markOne(n)} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px', border: 'none', borderTop: '1px solid var(--border, #e5e7eb)', background: n.is_read ? 'transparent' : 'rgba(59,130,246,0.06)', cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <strong style={{ fontSize: 13 }}>{n.title || 'Notification'}</strong>
                  {!n.is_read && <span style={{ width: 8, height: 8, borderRadius: 99, background: '#3b82f6', marginTop: 6, flex: '0 0 auto' }} />}
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted, #6b7280)', marginTop: 2 }}>{n.message}</div>
                <small className="muted">{n.created_at ? formatDateTime(n.created_at.replace('T', ' ').slice(0, 16)) : ''}</small>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
