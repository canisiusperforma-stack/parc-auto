import { useEffect, useRef, useState } from 'react';
import api, { errorMessage } from '../services/api.js';
import { Icon } from './Icons.jsx';

const INITIAL = {
  role: 'assistant',
  text: "Bonjour ! Je suis l’assistant intelligent du parc auto. Je peux répondre sur vos données, analyser la santé de la flotte, prévoir la demande et m’appuyer sur vos documents (RAG).",
  suggestions: ['Statistiques globales', 'Santé de la flotte', 'Prévisions de demande', 'Véhicules disponibles demain'],
};

export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([INITIAL]);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [open, messages, busy]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && open) setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const send = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || busy) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: msg }]);
    setBusy(true);
    try {
      const res = await api.post('/ai/assistant', { message: msg });
      setMessages((m) => [...m, { role: 'assistant', text: res.data.answer || '—', suggestions: res.data.suggestions || [], sources: res.data.sources || [] }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'assistant', text: `Désolé, une erreur est survenue : ${errorMessage(err)}`, suggestions: [], error: true }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`ai-assistant${open ? ' is-open' : ''}`}>
      {open && (
        <section className="ai-panel" role="dialog" aria-label="Assistant IA" aria-modal="false">
          <header className="ai-head">
            <div className="ai-head-id">
              <span className="ai-head-icon"><Icon name="spark" size={18} /></span>
              <div>
                <strong>Assistant IA</strong>
                <small>Copilote du parc automobile</small>
              </div>
            </div>
            <button type="button" className="ai-close" onClick={() => setOpen(false)} aria-label="Fermer l’assistant">
              <Icon name="x" size={18} />
            </button>
          </header>

          <div className="ai-body" ref={listRef}>
            {messages.map((m, i) => (
              <div key={i} className={`ai-msg ai-msg-${m.role}${m.error ? ' is-error' : ''}`}>
                {m.role === 'assistant' && <span className="ai-avatar" aria-hidden="true"><Icon name="spark" size={14} /></span>}
                <div className="ai-msg-content">
                  <div className="ai-bubble">{m.text}</div>
                  {m.role === 'assistant' && m.sources?.length > 0 && (
                    <div className="ai-sources" aria-label="Sources">
                      <Icon name="file" size={13} />
                      <span>{m.sources.map((s) => s.title || s.filename || 'Document').join(' · ')}</span>
                    </div>
                  )}
                  {m.role === 'assistant' && m.suggestions?.length > 0 && (
                    <div className="ai-suggestions">
                      {m.suggestions.map((s) => (
                        <button key={s} type="button" className="ai-chip" onClick={() => send(s)} disabled={busy}>{s}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <div className="ai-msg ai-msg-assistant">
                <span className="ai-avatar" aria-hidden="true"><Icon name="spark" size={14} /></span>
                <div className="ai-msg-content">
                  <div className="ai-bubble ai-typing" aria-live="polite" aria-label="Analyse en cours">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}
          </div>

          <form className="ai-inputbar" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez une question sur le parc, les réservations…"
              aria-label="Message à l’assistant"
              disabled={busy}
            />
            <button className="ai-send" type="submit" disabled={busy || !input.trim()} aria-label="Envoyer">
              <Icon name="arrowRight" size={18} />
            </button>
          </form>
        </section>
      )}

      <button type="button" className="ai-fab" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Fermer l’assistant IA' : 'Ouvrir l’assistant IA'} aria-expanded={open}>
        <Icon name={open ? 'x' : 'spark'} size={22} />
      </button>
    </div>
  );
}
