import useFetch from '../hooks/useFetch.js';
import { Icon } from './Icons.jsx';

const levelLabel = { critical: 'Critique', warning: 'À surveiller', good: 'Bon état' };

export default function AiFleetHealth() {
  const { data, loading, error } = useFetch('/ai/fleet-health');
  if (loading) return <div className="card dash-card"><p className="muted">Analyse prédictive de la flotte…</p></div>;
  if (error || !data) return null;
  const { summary, vehicles } = data;
  const focus = (vehicles || []).filter((v) => v.health.level !== 'good').slice(0, 5);

  return (
    <div className="card dash-card ai-fleet-health">
      <header className="card-head">
        <h2><span className="ai-badge"><Icon name="wrench" size={16} /> IA</span> Santé prédictive de la flotte</h2>
        <span className="muted">Score moyen {summary.average_score}/100</span>
      </header>
      <div className="ai-health-summary" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: focus.length ? 12 : 0 }}>
        <span className="badge badge-danger">Critiques : {summary.critical}</span>
        <span className="badge badge-amber">À surveiller : {summary.warning}</span>
        <span className="badge badge-ok">Bon état : {summary.good}</span>
      </div>
      {focus.length ? (
        <div className="ai-insight-list">
          {focus.map((v) => (
            <article key={v.id} className={`ai-insight tone-${v.health.level === 'critical' ? 'danger' : 'amber'}`}>
              <div className="ai-insight-icon"><Icon name="car" size={18} /></div>
              <div className="ai-insight-body">
                <strong>{v.label} <span className="muted">— {levelLabel[v.health.level]} ({v.health.score}/100)</span></strong>
                {v.factors?.length ? <p>{v.factors.join(' · ')}</p> : <p>Surveillance recommandée.</p>}
                <small><b>Recommandation :</b> {v.recommendation}</small>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="muted">Aucun véhicule à risque détecté par l’analyse prédictive.</p>
      )}
    </div>
  );
}
