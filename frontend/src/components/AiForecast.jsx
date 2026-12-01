import useFetch from '../hooks/useFetch.js';
import { Icon } from './Icons.jsx';

export default function AiForecast() {
  const { data, loading, error } = useFetch('/ai/forecast');
  if (loading) return <div className="card dash-card"><p className="muted">Calcul des prévisions de demande…</p></div>;
  if (error || !data) return null;
  const { next7, trend, busiestDayOfWeek } = data;

  return (
    <div className="card dash-card ai-forecast">
      <header className="card-head">
        <h2><span className="ai-badge"><Icon name="calendar" size={16} /> IA</span> Prévisions de demande</h2>
        <span className="muted">Tendance {trend?.label} ({trend?.deltaPct >= 0 ? '+' : ''}{trend?.deltaPct}%)</span>
      </header>
      <div style={{ display: 'grid', gap: 8 }}>
        <p><b>Pic attendu (7 jours) :</b> {next7?.peakDay ? `${next7.peakDay.label} ${next7.peakDay.date}` : '—'} {next7?.utilizationPct != null ? <span className="muted">· indicateur de charge ~{next7.utilizationPct}%</span> : null}</p>
        <p><b>Jour historiquement le plus chargé :</b> {busiestDayOfWeek ? `${busiestDayOfWeek.day} (${busiestDayOfWeek.count} missions)` : '—'}</p>
        {next7?.days?.length ? (
          <div style={{ marginTop: 4 }}>
            <small className="muted">Prochains jours (intensité historique relative) :</small>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {next7.days.map((d) => (
                <span key={d.date} className="badge" title={`${d.date} · score ${d.score}`}>{d.day.slice(0, 3)} {d.score}%</span>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
