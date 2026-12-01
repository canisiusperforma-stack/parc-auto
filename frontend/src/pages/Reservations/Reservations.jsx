import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import { Alert, DataState, confirmAction } from '../../components/ui.jsx';
import { Icon } from '../../components/Icons.jsx';
import {
  RESERVATION_STATUS, formatDayShort, formatDuration, formatPeriod, initials, isStaff,
} from '../../utils/format.js';
import ReservationForm from './ReservationForm.jsx';
import { AssignModal, CompleteModal, RejectModal } from './ReservationModals.jsx';
import ContractView from '../Contracts/ContractView.jsx';
import InvoiceView from '../Billing/InvoiceView.jsx';
import './Reservations.css';

const FLOW = [
  { key: 'pending', label: 'Demande' },
  { key: 'validated', label: 'Validée' },
  { key: 'in_progress', label: 'En cours' },
  { key: 'completed', label: 'Terminée' },
];

const FLOW_INDEX = Object.fromEntries(FLOW.map((s, i) => [s.key, i]));

const MONTHS = { janv: 'JAN', févr: 'FÉV', mars: 'MAR', avr: 'AVR', mai: 'MAI', juin: 'JUN', juil: 'JUL', août: 'AOÛ', sept: 'SEP', oct: 'OCT', nov: 'NOV', déc: 'DÉC' };

function dateParts(value) {
  if (!value) return { day: '—', month: '', year: '' };
  const [day, month] = formatDayShort(value).split(' ');
  return { day, month: MONTHS[month] || String(month).toUpperCase(), year: value.slice(0, 4) };
}

function actionIcon(label, cls) {
  if (cls.includes('danger')) return 'xcircle';
  if (['Valider', 'Démarrer', 'Terminer'].includes(label)) return 'check';
  if (label === 'Modifier') return 'edit';
  if (label === 'Contrat') return 'file';
  if (label.includes('facture')) return 'receipt';
  return 'route';
}

function actionTone(cls) {
  if (cls.includes('primary')) return 'primary';
  if (cls.includes('danger')) return 'danger';
  return 'ghost';
}

/** Barre de progression du workflow (étape courante + étapes franchies). */
function Stepper({ status }) {
  const index = FLOW_INDEX[status];
  if (index === undefined) {
    return (
      <div className="rv-stepper rv-stepper--halted" aria-label="Circuit interrompu">
        <span className="rv-halt-dot"><Icon name="xcircle" size={13} /></span>
        <span>{RESERVATION_STATUS[status] || status}</span>
        <span className="rv-stepper-hint">Hors du circuit standard</span>
      </div>
    );
  }
  return (
    <div className="rv-stepper" aria-label="Progression de la réservation">
      <div className="rv-stepper-track"><span style={{ width: `${((index + 1) / FLOW.length) * 100}%` }} /></div>
      {FLOW.map((step, i) => (
        <div key={step.key} className={`rv-step${i === index ? ' is-current' : ''}${i < index ? ' is-done' : ''}`}>
          <span className="rv-step-dot">{i < index ? <Icon name="check" size={11} /> : i + 1}</span>
          <span className="rv-step-label">{step.label}</span>
        </div>
      ))}
    </div>
  );
}

function ActionButton({ action, compact }) {
  const [label, cls, fn] = action;
  const tone = actionTone(cls);
  return (
    <button
      type="button"
      className={`rv-action rv-action--${tone}${compact ? ' is-compact' : ''}`}
      onClick={fn}
      title={label}
      aria-label={label}
    >
      <Icon name={actionIcon(label, cls)} size={compact ? 16 : 15} />
      {!compact && <span>{label}</span>}
    </button>
  );
}

/** Vue carte : riche, aérée, avec stepper et blocs d'information. */
function ReservationCard({ r, staff, actions }) {
  const duration = formatDuration(r.start_at, r.end_at);
  const date = dateParts(r.start_at);
  return (
    <article className={`rv-card rv-tone-${r.status}`}>
      <span className="rv-card-edge" aria-hidden="true" />
      <header className="rv-card-head">
        <div className="rv-datebox" aria-hidden="true">
          <span className="rv-datebox-month">{date.month}</span>
          <strong>{date.day}</strong>
          <span className="rv-datebox-year">{date.year}</span>
        </div>
        <div className="rv-card-title">
          <div className="rv-title-line">
            <h3>{r.destination}</h3>
            <span className="rv-ref">#{r.id}</span>
          </div>
          {r.purpose && <p className="rv-purpose">{r.purpose}</p>}
          <div className="rv-tags">
            <span className={`rv-status rv-status--${r.status}`}><i />{RESERVATION_STATUS[r.status]}</span>
            {duration && <span className="rv-pill"><Icon name="clock" size={12} />{duration}</span>}
            {r.driver_requested && <span className="rv-pill rv-pill--soft"><Icon name="user" size={12} />Chauffeur demandé</span>}
          </div>
        </div>
      </header>

      <Stepper status={r.status} />

      <div className="rv-details">
        <div className="rv-detail rv-detail--wide">
          <span className="rv-detail-icon"><Icon name="calendar" size={16} /></span>
          <div><span className="rv-detail-label">Période</span><span className="rv-detail-value">{formatPeriod(r.start_at, r.end_at)}</span></div>
        </div>
        <div className="rv-detail">
          <span className="rv-detail-icon"><Icon name="car" size={16} /></span>
          <div>
            <span className="rv-detail-label">Véhicule</span>
            {r.registration
              ? <span className="rv-detail-value">{r.brand} {r.model}<em className="rv-plate">{r.registration}</em></span>
              : <span className="rv-detail-value is-empty">Non attribué</span>}
          </div>
        </div>
        <div className="rv-detail">
          <span className="rv-detail-icon"><Icon name="user" size={16} /></span>
          <div>
            <span className="rv-detail-label">Conducteur</span>
            {r.driver_name
              ? <span className="rv-detail-value">{r.driver_name}</span>
              : <span className="rv-detail-value is-empty">{r.driver_requested ? 'À attribuer' : 'Sans conducteur'}</span>}
          </div>
        </div>
      </div>

      {r.status === 'rejected' && r.rejection_reason && (
        <div className="rv-notice" role="note"><Icon name="alert" size={15} /><span><strong>Motif du refus :</strong> {r.rejection_reason}</span></div>
      )}

      <footer className="rv-card-foot">
        <div className="rv-owner">
          {staff && r.requester_name
            ? <><span className="rv-avatar">{initials(r.requester_name)}</span><span className="rv-owner-name">{r.requester_name}</span></>
            : <span className="rv-owner-name">Réservation #{r.id}</span>}
        </div>
        <div className="rv-actions">{actions.map((a) => <ActionButton key={a[0]} action={a} />)}</div>
      </footer>
    </article>
  );
}

/** Vue liste : dense, alignée, pour un balayage rapide. */
function ReservationRow({ r, staff, actions }) {
  const date = dateParts(r.start_at);
  const duration = formatDuration(r.start_at, r.end_at);
  return (
    <article className={`rv-row rv-tone-${r.status}`}>
      <div className="rv-row-date" aria-hidden="true"><strong>{date.day}</strong><span>{date.month}</span></div>
      <div className="rv-row-main">
        <div className="rv-row-title"><h3>{r.destination}</h3><span className="rv-ref">#{r.id}</span></div>
        <p>{r.purpose || '—'} · {formatPeriod(r.start_at, r.end_at)}{duration ? ` · ${duration}` : ''}</p>
      </div>
      <div className="rv-row-resources">
        <span><Icon name="car" size={14} />{r.registration ? `${r.brand} ${r.model} · ${r.registration}` : 'Véhicule non attribué'}</span>
        <span><Icon name="user" size={14} />{r.driver_name || (r.driver_requested ? 'Conducteur à attribuer' : 'Sans conducteur')}</span>
      </div>
      {staff && r.requester_name && <span className="rv-row-owner">{initials(r.requester_name)}</span>}
      <span className={`rv-status rv-status--${r.status}`}><i />{RESERVATION_STATUS[r.status]}</span>
      <div className="rv-actions">{actions.map((a) => <ActionButton key={a[0]} action={a} compact />)}</div>
    </article>
  );
}

function StatCard({ label, value, hint, icon, tone }) {
  return (
    <div className={`rv-stat rv-stat--${tone}`}>
      <span className="rv-stat-icon"><Icon name={icon} size={17} /></span>
      <div className="rv-stat-body"><strong>{value}</strong><span>{label}</span></div>
      {hint && <span className="rv-stat-hint">{hint}</span>}
    </div>
  );
}

export default function Reservations() {
  const { user } = useAuth();
  const staff = isStaff(user);
  const canRequest = user.role !== 'driver';
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState(searchParams.get('status') ?? '');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('recent');
  const [view, setView] = useState('cards');
  const reservations = useFetch('/reservations');
  const [modal, setModal] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (searchParams.get('new') && canRequest) {
      setModal({ type: 'form' });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, canRequest]);

  const done = () => { setModal(null); reservations.reload(); };

  const act = async (r, path, confirm) => {
    if (confirm && !(await confirmAction(...confirm))) return;
    setActionError('');
    try {
      await api.put(`/reservations/${r.id}/${path}`);
      reservations.reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  };

  const createInvoice = async (r) => {
    setActionError('');
    try {
      const res = await api.post(`/reservations/${r.id}/invoice`, {});
      reservations.reload();
      setModal({ type: 'invoice', id: res.data.id });
    } catch (err) {
      setActionError(errorMessage(err));
    }
  };

  const actionsFor = (r) => {
    const mine = r.user_id === user.id;
    const buttons = [];
    if (r.status === 'pending') {
      if (staff) {
        buttons.push(['Valider', 'btn-primary', () => setModal({ type: 'assign', reservation: r })]);
        buttons.push(['Refuser', 'btn-danger', () => setModal({ type: 'reject', reservation: r })]);
      }
      if (staff || mine) buttons.push(['Modifier', 'btn-ghost', () => setModal({ type: 'form', reservation: r })]);
    }
    if (r.status === 'validated' && staff) buttons.push(['Démarrer', 'btn-primary', () => act(r, 'start', ['Confirmer le départ du véhicule ?', { title: 'Démarrer la mission', confirmLabel: 'Démarrer' }])]);
    if (r.status === 'in_progress' && staff) buttons.push(['Terminer', 'btn-primary', () => setModal({ type: 'complete', reservation: r })]);
    if (['pending', 'validated'].includes(r.status) && (staff || mine)) {
      buttons.push(['Annuler', 'btn-ghost', () => act(r, 'cancel', ['Annuler cette réservation ?', { title: 'Annuler la réservation', confirmLabel: 'Annuler la réservation', cancelLabel: 'Retour', tone: 'danger' }])]);
    }
    if (['validated', 'in_progress', 'completed'].includes(r.status)) {
      buttons.push(['Contrat', 'btn-ghost', () => setModal({ type: 'contract', id: r.id })]);
      if (r.invoice_id && user.role !== 'driver') buttons.push(['Facture', 'btn-ghost', () => setModal({ type: 'invoice', id: r.invoice_id })]);
      else if (!r.invoice_id && staff) buttons.push(['Créer la facture', 'btn-ghost', () => createInvoice(r)]);
    }
    return buttons;
  };

  const all = reservations.data ?? [];
  const countOf = (key) => (key ? all.filter((r) => r.status === key).length : all.length);
  const tabs = [['', 'Toutes'], ...Object.entries(RESERVATION_STATUS)]
    .map(([key, label]) => [key, label, countOf(key)])
    .filter(([key, , n]) => !key || n > 0 || key === status);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = all.filter((r) => {
      if (status && r.status !== status) return false;
      if (!q) return true;
      return [r.id, r.destination, r.purpose, r.requester_name, r.registration, r.brand, r.model, r.driver_name]
        .some((v) => v != null && String(v).toLowerCase().includes(q));
    });
    const rank = { pending: 0, validated: 1, in_progress: 2, completed: 3, rejected: 4, cancelled: 5 };
    return [...list].sort((a, b) => {
      if (sort === 'oldest') return String(a.start_at).localeCompare(String(b.start_at));
      if (sort === 'status') return (rank[a.status] ?? 9) - (rank[b.status] ?? 9) || String(b.start_at).localeCompare(String(a.start_at));
      return String(b.start_at).localeCompare(String(a.start_at));
    });
  }, [all, status, query, sort]);

  const total = all.length || 1;
  const completion = Math.round((countOf('completed') / total) * 100);

  return (
    <div className="rv-page">
      <header className="rv-hero">
        <div>
          <span className="rv-eyebrow"><i />Centre de pilotage des réservations</span>
          <h1>{staff ? 'Réservations' : 'Mes réservations'}</h1>
          <p>{staff
            ? 'Supervisez les demandes, affectez les ressources et suivez chaque mission.'
            : 'Retrouvez vos demandes, vos missions attribuées et leurs documents.'}</p>
        </div>
        <div className="rv-hero-actions">
          {canRequest && (
            <button type="button" className="rv-primary-cta" onClick={() => setModal({ type: 'form' })}>
              <Icon name="plus" size={17} /><span>Nouvelle réservation</span>
            </button>
          )}
          <button type="button" className="rv-icon-btn" onClick={() => reservations.reload()} title="Actualiser" aria-label="Actualiser">
            <Icon name="route" size={17} />
          </button>
        </div>
      </header>

      <section className="rv-stats" aria-label="Indicateurs des réservations">
        <StatCard label="Total" value={all.length} hint="toutes demandes" icon="inbox" tone="all" />
        <StatCard label="En attente" value={countOf('pending')} hint={countOf('pending') ? 'à traiter' : 'à jour'} icon="clock" tone="pending" />
        <StatCard label="En cours" value={countOf('in_progress')} hint="missions actives" icon="route" tone="progress" />
        <StatCard label="Terminées" value={countOf('completed')} hint="clôturées" icon="check" tone="done" />
        <div className="rv-stat rv-stat--rate">
          <div className="rv-ring" style={{ '--pct': `${completion}%` }}><span>{completion}%</span></div>
          <div className="rv-stat-body"><strong>Clôture</strong><span>taux de réalisation</span></div>
        </div>
      </section>

      <section className="rv-toolbar" aria-label="Filtres et affichage">
        <div className="rv-search">
          <Icon name="search" size={16} />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher une destination, un véhicule, un conducteur…" />
          {query && <button type="button" onClick={() => setQuery('')} title="Effacer" aria-label="Effacer la recherche"><Icon name="x" size={14} /></button>}
        </div>

        <div className="rv-tabs" role="tablist" aria-label="Filtrer par statut">
          {tabs.map(([key, label, n]) => (
            <button key={key} type="button" role="tab" aria-selected={status === key}
              className={`rv-tab${status === key ? ' is-active' : ''}`} onClick={() => setStatus(key)}>
              <span>{label}</span><b>{n}</b>
            </button>
          ))}
        </div>

        <div className="rv-tools">
          <label className="rv-select">
            <span className="sr-only">Trier par</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="recent">Plus récentes</option>
              <option value="oldest">Plus anciennes</option>
              <option value="status">Par statut</option>
            </select>
          </label>
          <div className="rv-view" role="group" aria-label="Mode d'affichage">
            <button type="button" className={view === 'cards' ? 'is-active' : ''} onClick={() => setView('cards')} title="Vue cartes" aria-label="Vue cartes"><Icon name="dashboard" size={15} /><span>Cartes</span></button>
            <button type="button" className={view === 'list' ? 'is-active' : ''} onClick={() => setView('list')} title="Vue liste" aria-label="Vue liste"><Icon name="menu" size={15} /><span>Liste</span></button>
          </div>
        </div>
      </section>

      <div className="rv-result-bar">
        <span><strong>{shown.length}</strong> réservation{shown.length > 1 ? 's' : ''} affichée{shown.length > 1 ? 's' : ''}{status ? ` · ${RESERVATION_STATUS[status]}` : ''}</span>
        {(query || status) && <button type="button" onClick={() => { setQuery(''); setStatus(''); }}>Réinitialiser les filtres <Icon name="x" size={13} /></button>}
      </div>

      <Alert>{actionError}</Alert>

      <DataState loading={reservations.loading && !reservations.data} error={reservations.error} empty={Boolean(reservations.data) && shown.length === 0}>
        <div className={view === 'cards' ? 'rv-grid' : 'rv-rows'}>
          {shown.map((r) => view === 'cards'
            ? <ReservationCard key={r.id} r={r} staff={staff} actions={actionsFor(r)} />
            : <ReservationRow key={r.id} r={r} staff={staff} actions={actionsFor(r)} />)}
        </div>
      </DataState>

      {modal?.type === 'form' && <ReservationForm reservation={modal.reservation} onClose={() => setModal(null)} onSaved={done} />}
      {modal?.type === 'assign' && <AssignModal reservation={modal.reservation} onClose={() => setModal(null)} onDone={done} />}
      {modal?.type === 'reject' && <RejectModal reservation={modal.reservation} onClose={() => setModal(null)} onDone={done} />}
      {modal?.type === 'contract' && <ContractView reservationId={modal.id} onClose={done} />}
      {modal?.type === 'invoice' && <InvoiceView id={modal.id} onClose={done} />}
      {modal?.type === 'complete' && <CompleteModal reservation={modal.reservation} onClose={() => setModal(null)} onDone={done} />}
    </div>
  );
}
