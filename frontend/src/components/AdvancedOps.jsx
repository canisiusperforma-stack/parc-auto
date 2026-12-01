import { useState } from 'react';
import useFetch from '../hooks/useFetch.js';
import api, { errorMessage } from '../services/api.js';
import { Icon } from './Icons.jsx';
import { formatMoney } from '../utils/format.js';
import { RevenueTrendChart, UtilizationChart } from './Charts.jsx';

export default function AdvancedOps() {
  const { data, loading, error, reload } = useFetch('/analytics/overview');
  const [running, setRunning] = useState(false);
  const [msg, setMsg] = useState('');
  const [outbox, setOutbox] = useState(null);
  const [outboxOpen, setOutboxOpen] = useState(false);

  const runReminders = async () => {
    setRunning(true); setMsg('');
    try {
      const res = await api.post('/automation/run-reminders');
      const emails = `${res.data.emails_sent || 0} email(s) envoyé(s)`;
      const failed = res.data.email_failures
        ? ` · ${res.data.email_failures} échec(s) — cliquez sur « Emails » pour les consulter` : '';
      setMsg(`Analyse exécutée : ${res.data.created} notification(s) générée(s) · ${emails}${failed}.`);
      reload();
    } catch (e) {
      setMsg(errorMessage(e));
    } finally { setRunning(false); }
  };

  const showOutbox = async () => {
    if (outboxOpen) { setOutboxOpen(false); return; }
    try {
      const res = await api.get('/emails/outbox', { params: { limit: 15 } });
      setOutbox(res.data || []);
      setOutboxOpen(true);
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };

  if (loading) return <div className="card dash-card chart-card"><p className="muted">Chargement des analytiques avancées…</p></div>;
  if (error || !data) return null;
  const { kpis, series, utilization, costs } = data;
  const months = series?.months || [];

  return (
    <div className="card dash-card chart-card">
      <header className="card-head">
        <h2><span className="ai-badge"><Icon name="chart" size={16} /> Ops</span> Analytiques & automatisation</h2>
        <div style={{ display: 'flex', gap: '.4rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={showOutbox}>Emails {outbox?.length ? `(${outbox.length})` : ''}</button>
          <button className="btn btn-ghost btn-sm" onClick={runReminders} disabled={running}>{running ? 'Analyse…' : 'Lancer rappels intelligents'}</button>
        </div>
      </header>
      {msg && <p className="muted" style={{ marginTop: 0 }}>{msg}</p>}
      {outboxOpen && (
        <div className="outbox-panel" style={{ margin: '0 0 .8rem', padding: '.7rem', border: '1px solid var(--border)', borderRadius: 12, background: 'var(--surface-2)' }}>
          <strong style={{ fontSize: '.82rem' }}>Emails non distribués (outbox local)</strong>
          {!outbox?.length && <p className="muted" style={{ margin: '.4rem 0 0', fontSize: '.78rem' }}>Aucun email en attente.</p>}
          {outbox?.map((mail, i) => (
            <div key={i} style={{ padding: '.5rem 0', borderTop: i ? '1px solid var(--border)' : 0, fontSize: '.76rem' }}>
              <div><strong>{mail.subject}</strong> <span className={`badge ${mail.status === 'failed' ? 'badge-danger' : 'badge-amber'}`}>{mail.status}</span></div>
              <div className="muted">{(Array.isArray(mail.to) ? mail.to : [mail.to]).filter(Boolean).join(', ')} — {String(mail.created_at || '').slice(0, 16).replace('T', ' ')}</div>
              {mail.error && <div style={{ color: '#dc2626' }}>{mail.error}</div>}
            </div>
          ))}
        </div>
      )}
      <div className="kpi-grid">
        <div className="kpi-tile"><small>CA encaissé</small><strong>{formatMoney(kpis.total_revenue)}</strong></div>
        <div className="kpi-tile"><small>Facturé</small><strong>{formatMoney(kpis.total_invoiced)}</strong></div>
        <div className="kpi-tile"><small>Reste à encaisser</small><strong>{formatMoney(kpis.outstanding)}</strong></div>
        <div className="kpi-tile"><small>Taux encaissement</small><strong>{kpis.collection_rate}%</strong></div>
      </div>
      <div className="charts-grid">
        <section className="chart-panel">
          <h3>Revenus & réservations (mensuel)</h3>
          <RevenueTrendChart months={months} />
        </section>
        <section className="chart-panel">
          <h3>Véhicules les plus utilisés (90 j)</h3>
          <UtilizationChart items={utilization?.top || []} />
        </section>
      </div>
      <div className="charts-grid" style={{ marginTop: 12 }}>
        <section className="chart-panel">
          <h3>Top coûts maintenance</h3>
          <ul className="compact-list">
            {(costs?.top_maintenance || []).map((c) => (
              <li key={c.vehicle_id}><span>{c.label}</span><strong>{formatMoney(c.cost)}</strong></li>
            ))}
            {!costs?.top_maintenance?.length && <li className="muted">Aucune donnée</li>}
          </ul>
        </section>
        <section className="chart-panel">
          <h3>Véhicules sans mission récente</h3>
          <ul className="compact-list">
            {(utilization?.idle || []).slice(0, 6).map((u) => (
              <li key={u.id}><span>{u.label}</span><strong className="muted">0</strong></li>
            ))}
            {!utilization?.idle?.length && <li className="muted">Tous les véhicules ont eu de l'activité récente</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
