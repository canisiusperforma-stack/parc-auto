import useFetch from '../hooks/useFetch.js';
import { Icon } from './Icons.jsx';

const levelTone = { high: 'danger', medium: 'amber', low: 'primary' };
const typeIcon = { action: 'alert', risk: 'alert', optimization: 'spark', finance: 'receipt', info: 'info', ok: 'check' };

export default function AiInsights({ compact = false }) {
  const { data, loading, error } = useFetch('/ai/insights');
  if (loading) return <div className="card dash-card"><p className="muted">Analyse intelligente en cours…</p></div>;
  if (error || !data) return null;
  const insights = data.insights || [];
  if (!insights.length) return null;

  return (
    <div className={`card dash-card ai-insights ${compact ? 'compact' : ''}`}>
      <header className="card-head">
        <h2><span className="ai-badge"><Icon name={compact ? 'spark' : 'spark'} size={16} /> IA</span> Insights intelligents</h2>
        <span className="muted">Analyse en temps réel</span>
      </header>
      <div className="ai-insight-list">
        {insights.slice(0, compact ? 3 : 6).map((it, i) => (
          <article key={i} className={`ai-insight tone-${levelTone[it.level] || 'primary'}`}>
            <div className="ai-insight-icon"><Icon name={typeIcon[it.type] || 'spark'} size={18} /></div>
            <div className="ai-insight-body">
              <strong>{it.title}</strong>
              <p>{it.message}</p>
              {it.recommendation && <small><b>Recommandation :</b> {it.recommendation}</small>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}