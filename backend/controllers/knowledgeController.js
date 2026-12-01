import multer from 'multer';
import { KnowledgeDocument } from '../models/index.js';
import { ingestDocument } from '../services/rag.js';
import { badRequest, notFound } from '../utils/httpError.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

export const uploadMiddleware = upload.single('file');

export async function list(_req, res) {
  const docs = await KnowledgeDocument.find({}, { id: 1, title: 1, filename: 1, mime: 1, size: 1, created_at: 1, uploaded_by: 1, 'chunks.length': 1 }).sort({ id: -1 }).lean();
  res.json(docs.map((d) => ({
    id: d.id, title: d.title, filename: d.filename, mime: d.mime, size: d.size,
    created_at: d.created_at, uploaded_by: d.uploaded_by, chunks: Array.isArray(d.chunks) ? d.chunks.length : 0,
  })));
}

export async function create(req, res) {
  if (!req.file) throw badRequest('Aucun fichier fourni');
  const doc = await ingestDocument({ file: req.file, title: req.body?.title, userId: req.user.id });
  res.status(201).json({ id: doc.id, title: doc.title, filename: doc.filename, mime: doc.mime, size: doc.size, chunks: doc.chunks?.length || 0, created_at: doc.created_at });
}

export async function remove(req, res) {
  const result = await KnowledgeDocument.deleteOne({ id: Number(req.params.id) });
  if (!result.deletedCount) throw notFound('Document introuvable');
  res.status(204).end();
}