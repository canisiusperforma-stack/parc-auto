import pdf from 'pdf-parse';
import { KnowledgeDocument } from '../models/index.js';
import { insertRow } from '../utils/sql.js';

const STOP = new Set(['le','la','les','de','des','du','un','une','et','en','a','à','au','aux','pour','par','sur','dans','avec','est','sont','ce','cet','cette','ces','que','qui','quoi','ou','où','ne','pas','plus','moins','the','and','of','to','in','for','on','with','is','are','be','as','by','or','an','at','from','it','this','that']);

export function normalizeText(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stem(t) {
  let w = t;
  if (w.length > 6) w = w.replace(/(ation|itions|tion|sion|ments|ment|ences|ence|ances|ance|euses|euse|eurs|eur|ives|ive|ifs|if|ables|able|istes|iste|isme|aires|aire)$/,'');
  if (w.length > 5) w = w.replace(/(aient|erent|irent|eres|erai|eras|erez|era|ions|iez|ent|ant|ees|ee|es|er|ez|ir|is|it)$/,'');
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1);
  if (w.length > 4 && w.endsWith('s')) w = w.slice(0, -1);
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1);
  return w.length >= 3 ? w : t;
}

export function tokenize(s) {
  const raw = normalizeText(s).split(' ').filter((t) => t.length > 1 && !STOP.has(t));
  const out = [];
  for (const t of raw) {
    out.push(t);
    const st = stem(t);
    if (st !== t) out.push(st);
  }
  return out;
}

export function tokenSet(s) {
  return new Set(tokenize(s));
}

export function chunkText(text, size = 900, overlap = 150) {
  const clean = String(text || '').replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (!clean) return [];
  const chunks = [];
  let i = 0;
  while (i < clean.length) {
    const end = Math.min(clean.length, i + size);
    let slice = clean.slice(i, end);
    if (end < clean.length) {
      const cut = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('\n'), slice.lastIndexOf('? '), slice.lastIndexOf('! '));
      if (cut > size * 0.55) slice = slice.slice(0, cut + 1);
    }
    const t = slice.trim();
    if (t) chunks.push(t);
    if (end >= clean.length) break;
    i += Math.max(1, slice.length - overlap);
  }
  return chunks;
}

export async function extractText(file) {
  const name = (file.originalname || '').toLowerCase();
  const mime = file.mimetype || '';
  const buf = file.buffer;
  if (mime === 'application/pdf' || name.endsWith('.pdf')) {
    try {
      const data = await pdf(buf);
      return String(data.text || '').trim();
    } catch {
      return buf.toString('utf8');
    }
  }
  // txt, md, csv, json, html, xml, etc.
  return buf.toString('utf8');
}

export async function ingestDocument({ file, title, userId }) {
  const text = await extractText(file);
  const clean = String(text || '').replace(/\u0000/g, '').trim();
  if (!clean || clean.length < 20) {
    const err = new Error("Impossible d'extraire du texte exploitable du document (fichier vide ou non supporté).");
    err.status = 400;
    throw err;
  }
  const chunks = chunkText(clean).map((t, index) => ({ index, text: t }));
  const doc = {
    title: String(title || file.originalname || 'Document').slice(0, 120),
    filename: file.originalname || 'document',
    mime: file.mimetype || '',
    size: file.size || Buffer.byteLength(clean, 'utf8'),
    text: clean.slice(0, 200000),
    chunks: chunks.slice(0, 300),
    uploaded_by: userId ?? null,
    created_at: new Date().toISOString(),
  };
  const id = await insertRow(KnowledgeDocument, doc);
  return KnowledgeDocument.findOne({ id }).lean();
}

function scoreChunk(queryTokens, chunkTextStr) {
  if (!queryTokens.length) return 0;
  const ctoks = tokenize(chunkTextStr);
  if (!ctoks.length) return 0;
  const freq = new Map();
  for (const t of ctoks) freq.set(t, (freq.get(t) || 0) + 1);
  const uniqQ = [...new Set(queryTokens)];
  let score = 0;
  const matched = new Set();
  for (const q of uniqQ) {
    if (freq.has(q)) { score += 1 + Math.min(2, Math.log(1 + freq.get(q))); matched.add(q); }
  }
  const qn = normalizeText(uniqQ.join(' '));
  const cn = normalizeText(chunkTextStr);
  if (qn.length > 3 && cn.includes(qn)) score += 3;
  score += (matched.size / Math.max(1, uniqQ.length)) * 2.5;
  return score;
}

export async function retrieveContext(query, { limit = 4 } = {}) {
  const qTokens = tokenize(query);
  if (!qTokens.length) return { context: '', sources: [], matches: [] };
  const docs = await KnowledgeDocument.find({}, { id: 1, title: 1, filename: 1, chunks: 1 }).lean();
  const scored = [];
  for (const d of docs) {
    for (const ch of (d.chunks || [])) {
      const text = ch.text || '';
      const base = scoreChunk(qTokens, text);
      if (base <= 0.8) continue;
      // boost by best sentence relevance to favor chunks that actually answer
      const lines = text.split(/\n+/).flatMap((l) => l.split(/(?<=[\.!?])\s+(?=[A-ZÀ-ÖØ-Ý0-9])/)).filter(Boolean);
      let best = 0;
      for (const line of lines) best = Math.max(best, sentenceScore(query, qTokens, line));
      const s = base + Math.max(0, best) * 1.2;
      scored.push({ score: s, text, docId: d.id, title: d.title, filename: d.filename, index: ch.index });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, limit);
  if (!top.length) return { context: '', sources: [], matches: [] };
  const context = top.map((t, i) => `[Source ${i + 1}: ${t.title}]\n${t.text}`).join('\n\n---\n\n');
  const seen = new Set();
  const sources = [];
  for (const t of top) {
    const key = t.docId;
    if (seen.has(key)) continue;
    seen.add(key);
    sources.push({ id: t.docId, title: t.title, filename: t.filename });
  }
  return { context, sources, matches: top };
}

function sentenceScore(query, qTokens, sentence) {
  const t = sentence;
  const n = normalizeText(t);
  const tokSet = tokenSet(t);
  const uniqQ = [...new Set(qTokens)];
  let sc = 0;
  let matched = 0;
  for (const q of uniqQ) {
    if (tokSet.has(q) || n.includes(q)) { sc += 1.3; matched++; }
  }
  if (!matched) return -1;
  sc += (matched / Math.max(1, uniqQ.length)) * 2.8;

  const qn = normalizeText(query);
  const isWho = /\b(qui|quel role|quelle personne|par qui)\b/.test(qn);
  const isHow = /\b(comment|procedure|etapes|creer|faire|reserver|valider|annuler|modifier|demarrer|terminer)\b/.test(qn);
  const isWhat = /\b(quel|quelle|quels|quelles|qu est ce|definition|signifie|statut|liste|c est quoi)\b/.test(qn);
  const isCan = /\b(peut on|puis je|est il possible|possible de|autorise)\b/.test(qn);

  if (isWho && /(admin|administrateur|gestionnaire|manager|personnel|utilisateur|conducteur|demandeur|valideur|responsable|role)/.test(n)) sc += 2.5;
  if (isHow && /(aller|cliquer|ouvrir|selectionn|renseigner|indiquer|creer|valider|soumettre|consulter|acceder|puis|etape|dans|page|menu|reservation|demande)/.test(n)) sc += 1.4;
  if (isWhat && /(est|sont|signifie|correspond|defini|liste|comprend|peut etre|statut|designe)/.test(n)) sc += 0.8;
  if (isCan && /(peut|possible|autorise|permis|uniquement|seul|reserve|doit|ne peut pas|interdit|non)/.test(n)) sc += 1.2;

  if (/(^|\s)(titre|fichier|version|language|type|project)(\s|:)/.test(n) && matched < 2) sc -= 2.5;
  if (t.length < 25) sc -= 0.5;
  if (t.length > 420) sc -= 0.4;
  return sc;
}

export function composeRagAnswer(query, context, sources, matches = []) {
  if (!context) return null;

  const cleanLine = (s) => String(s || '')
    .replace(/^\[Source \d+:.*?\]\s*/i, '')
    .replace(/^#{1,6}\s+/, '')
    .replace(/^>\s?/, '')
    .replace(/^[-*+]\s+/, '')
    .replace(/^\d+[.)]\s+/, '')
    .replace(/^\|\s?/, '')
    .replace(/\s?\|\s?/g, ' · ')
    .replace(/\|/g, ' ')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  const qTokens = tokenize(query);
  const rawBlocks = (matches && matches.length ? matches.map((m) => m.text) : context.split(/\n\n---\n\n/))
    .map((b) => b.replace(/^\[Source \d+:.*?\]\s*/i, '')).filter(Boolean);

  const candidates = [];
  const seen = new Set();
  const push = (text) => {
    const t = cleanLine(text);
    if (t.length < 20) return;
    if (/^[-=]{3,}$/.test(t)) return;
    const key = normalizeText(t).slice(0, 80);
    if (!key || seen.has(key)) return;
    seen.add(key);
    const sc = sentenceScore(query, qTokens, t);
    if (sc < 1.2) return;
    candidates.push({ t, sc });
  };

  for (const block of rawBlocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const heading = /^#{1,6}\s+(.+)/.exec(line);
      if (heading) { push(heading[1]); continue; }
      const parts = line.split(/(?<=[\.!?])\s+(?=[A-ZÀ-ÖØ-Ý0-9])/).filter(Boolean);
      if (parts.length > 1) parts.forEach((p) => push(p));
      else push(line);
    }
  }

  candidates.sort((a, b) => b.sc - a.sc);
  if (!candidates.length) {
    const fallback = cleanLine(rawBlocks[0] || '').split(/(?<=[\.!?])\s+/).slice(0, 2).join(' ').trim();
    return fallback.length >= 20 ? fallback.slice(0, 500) : null;
  }

  const topScore = candidates[0].sc;
  // keep only high-confidence candidates close to the best one
  let picked = candidates.filter((c, i) => i === 0 || c.sc >= topScore - 1.0).map((c) => c.t);
  const uniq = [];
  const seenPick = new Set();
  for (const t of picked) {
    const k = normalizeText(t).slice(0, 70);
    if (seenPick.has(k)) continue;
    seenPick.add(k);
    uniq.push(t);
    if (uniq.length >= 4) break;
  }

  const isHow = /^(comment|pourquoi)/i.test(query.trim()) || /\b(comment|etapes|procedure)\b/.test(normalizeText(query));
  let answer;
  if (isHow && uniq.length >= 2 && uniq.slice(0, 4).every((x) => x.length < 220)) {
    answer = uniq.slice(0, 4).map((x) => '- ' + x.replace(/[\s.]+$/, '')).join('\n');
  } else if (topScore >= 5.5 || uniq.length === 1) {
    answer = uniq[0];
  } else if (uniq[0].length <= 300) {
    answer = uniq.slice(0, 2).join(' ');
  } else {
    answer = uniq[0];
  }

  answer = answer.replace(/[ \t]+/g, ' ').replace(/ \n/g, '\n').replace(/\n /g, '\n').replace(/\s+([,.;:!?])/g, '$1').trim();
  if (answer.length > 900) {
    const cut = answer.lastIndexOf('. ', 880);
    answer = (cut > 300 ? answer.slice(0, cut + 1) : answer.slice(0, 880).trim()) + (cut > 300 ? '' : '…');
  }
  return answer || null;
}

