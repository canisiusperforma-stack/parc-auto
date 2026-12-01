import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ComposedChart, Line,
} from 'recharts';
import { formatMoney } from '../utils/format.js';

const COLORS = ['#6366f1', '#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6'];

function tooltipMoney(v) { return formatMoney(v); }

export function RevenueTrendChart({ months = [] }) {
  const data = (months || []).map((m) => ({ ...m, label: m.month.slice(5) }));
  if (!data.length) return <p className="muted">Pas assez de données pour afficher le graphique.</p>;
  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <ComposedChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.25)" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={(v) => v >= 1000 ? `${Math.round(v/1000)}k` : v} />
          <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} allowDecimals={false} />
          <Tooltip formatter={(value, name) => name === 'revenue' ? [tooltipMoney(value), 'Revenus'] : name === 'reservations' ? [value, 'Réservations'] : [tooltipMoney(value), 'Facturé']} />
          <Legend />
          <Area yAxisId="left" type="monotone" dataKey="revenue" name="Revenus" stroke="#6366f1" fill="url(#revGrad)" strokeWidth={2} />
          <Bar yAxisId="right" dataKey="reservations" name="Réservations" fill="#22c55e" radius={[6, 6, 0, 0]} maxBarSize={28} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FleetStatusChart({ vehicles }) {
  if (!vehicles) return null;
  const entries = [
    { name: 'Disponible', value: vehicles.available || 0, color: '#22c55e' },
    { name: 'Réservé', value: vehicles.reserved || 0, color: '#3b82f6' },
    { name: 'En mission', value: vehicles.in_mission || 0, color: '#8b5cf6' },
    { name: 'Maintenance', value: vehicles.maintenance || 0, color: '#f59e0b' },
    { name: 'Hors service', value: vehicles.out_of_service || 0, color: '#ef4444' },
  ].filter((e) => e.value > 0);
  if (!entries.length) return <p className="muted">Aucune donnée flotte.</p>;
  return (
    <div style={{ width: '100%', height: 240 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={entries} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3} stroke="none">
            {entries.map((e, i) => <Cell key={e.name} fill={e.color || COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip formatter={(v, n) => [`${v} véhicule(s)`, n]} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function UtilizationChart({ items = [] }) {
  const data = (items || []).slice(0, 6).map((u) => ({ name: (u.label || '').split('(')[0].trim().slice(0, 18), missions: u.missions_90d || 0 }));
  if (!data.length) return <p className="muted">Aucune donnée d'utilisation.</p>;
  return (
    <div style={{ width: '100%', height: 240 }}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.25)" />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
          <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
          <Tooltip formatter={(v) => [`${v} mission(s)`, '90 derniers jours']} />
          <Bar dataKey="missions" name="Missions (90j)" fill="#6366f1" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
