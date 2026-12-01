import { useRef, useState } from 'react';
import api, { errorMessage } from '../../services/api.js';
import useFetch from '../../hooks/useFetch.js';
import { Alert, DataState, PageHeader, confirmDelete } from '../../components/ui.jsx';
import { Icon } from '../../components/Icons.jsx';
import { formatDate } from '../../utils/format.js';

export default function Knowledge() {
  const docs = useFetch('/ai/documents');
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ error: '', ok: '' });
  const inputRef = useRef(null);

  const onUpload = async (e) => {
    e.preventDefault();
    if (!file) return setMsg({ error: 'Veuillez sélectionner un fichier.', ok: '' });
    setBusy(true);
    setMsg({ error: '', ok: '' });
    try {
      const fd = new FormData();
      fd.append('file', file);
      if (title.trim()) fd.append('title', title.trim());
      await api.post('/ai/documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setFile(null);
      setTitle('');
      if (inputRef.current) inputRef.current.value = '';
      setMsg({ error: '', ok: 'Document importé et indexé pour le RAG.' });
      docs.reload();
    } catch (err) {
      setMsg({ error: errorMessage(err), ok: '' });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (d) => {
    if (!(await confirmDelete(`Supprimer le document « ${d.title || d.filename} » ?`))) return;
    try {
      await api.delete(`/ai/documents/${d.id}`);
      docs.reload();
    } catch (err) {
      setMsg({ error: errorMessage(err), ok: '' });
    }
  };

  return (
    <>
      <PageHeader title="Base de connaissances IA (RAG)" />
      <div className="stack" style={{ maxWidth: 980 }}>
        <section className="card">
          <header className="section-title" style={{ marginBottom: '1rem' }}>
            <span className="section-icon"><Icon name="spark" size={20} /></span>
            <div>
              <h2>Importer un document</h2>
              <p className="muted">L’assistant utilisera ces documents (recherche locale/RAG, sans API externe) pour répondre aux questions. Formats conseillés : TXT, MD, CSV, JSON, PDF.</p>
            </div>
          </header>
          <Alert>{msg.error}</Alert>
          {msg.ok && <Alert tone="ok">{msg.ok}</Alert>}
          <form className="form-grid" onSubmit={onUpload}>
            <label className="field field-wide">
              <span>Titre (optionnel)</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Ex. Procédure de réservation" />
            </label>
            <label className="field field-wide">
              <span>Fichier *</span>
              <input ref={inputRef} type="file" accept=".txt,.md,.csv,.json,.pdf,.html,.xml,.log" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              <small>Le texte est extrait et découpé en segments pour la recherche. Taille max 8 Mo.</small>
            </label>
            <div className="field-wide actions">
              <button className="btn btn-primary" disabled={busy || !file}>{busy ? 'Import en cours…' : 'Importer et indexer'}</button>
            </div>
          </form>
        </section>

        <section className="card">
          <header className="card-head"><h2>Documents importés</h2><span className="muted">{docs.data?.length || 0} document(s)</span></header>
          <DataState loading={docs.loading} error={docs.error} empty={docs.data?.length === 0}>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Titre</th><th>Fichier</th><th>Segments</th><th>Taille</th><th>Importé le</th><th /></tr></thead>
                <tbody>
                  {docs.data?.map((d) => (
                    <tr key={d.id}>
                      <td><strong>{d.title || d.filename}</strong></td>
                      <td className="muted">{d.filename}</td>
                      <td>{d.chunks ?? 0}</td>
                      <td>{d.size ? `${Math.ceil(d.size / 1024)} Ko` : '—'}</td>
                      <td>{d.created_at ? formatDate(d.created_at) : '—'}</td>
                      <td className="row-actions"><button className="btn btn-danger btn-sm" onClick={() => remove(d)}>Supprimer</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataState>
        </section>
      </div>
    </>
  );
}