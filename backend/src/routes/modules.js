import { Router } from 'express';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { dirname, join, extname } from 'path';
import { existsSync, unlinkSync } from 'fs';
import pool from '../db.js';
import { adminOnly } from '../middleware.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const uploadsDir = join(__dirname, '..', '..', 'uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e6);
    cb(null, unique + extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Hanya file PDF yang diperbolehkan'));
    }
  },
});

const router = Router();

// GET /api/modules — all users can see modules
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, title, description, content, category, key_takeaway, pdf_path, created_at FROM modules ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Get modules error:', err);
    res.status(500).json({ error: 'Gagal mengambil modul' });
  }
});

// POST /api/modules — admin only, create module with optional PDF
router.post('/', adminOnly, upload.single('pdf'), async (req, res) => {
  try {
    const { title, description, content, category, key_takeaway } = req.body;
    if (!title || !category) {
      return res.status(400).json({ error: 'Judul dan kategori wajib diisi' });
    }
    const pdfPath = req.file ? req.file.filename : null;
    const [result] = await pool.query(
      'INSERT INTO modules (title, description, content, category, key_takeaway, pdf_path, created_by) VALUES (?,?,?,?,?,?,?)',
      [title, description || null, content || null, category, key_takeaway || null, pdfPath, req.user.id]
    );
    res.status(201).json({
      id: result.insertId,
      title, description, content, category, key_takeaway,
      pdf_path: pdfPath,
      created_at: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Create module error:', err);
    res.status(500).json({ error: 'Gagal membuat modul' });
  }
});

// PUT /api/modules/:id — admin only, update module
router.put('/:id', adminOnly, upload.single('pdf'), async (req, res) => {
  try {
    const { title, description, content, category, key_takeaway } = req.body;
    // If new PDF uploaded, delete old one
    if (req.file) {
      const [existing] = await pool.query('SELECT pdf_path FROM modules WHERE id = ?', [req.params.id]);
      const old = /** @type {any[]} */ (existing)[0];
      if (old?.pdf_path) {
        const oldPath = join(uploadsDir, old.pdf_path);
        if (existsSync(oldPath)) unlinkSync(oldPath);
      }
    }
    const pdfPath = req.file ? req.file.filename : undefined;
    const fields = ['title=?', 'description=?', 'content=?', 'category=?', 'key_takeaway=?'];
    const values = [title, description || null, content || null, category, key_takeaway || null];
    if (pdfPath !== undefined) {
      fields.push('pdf_path=?');
      values.push(pdfPath);
    }
    values.push(req.params.id);
    await pool.query(`UPDATE modules SET ${fields.join(', ')} WHERE id = ?`, values);
    res.json({ success: true });
  } catch (err) {
    console.error('Update module error:', err);
    res.status(500).json({ error: 'Gagal update modul' });
  }
});

// DELETE /api/modules/:id — admin only
router.delete('/:id', adminOnly, async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT pdf_path FROM modules WHERE id = ?', [req.params.id]);
    const old = /** @type {any[]} */ (existing)[0];
    if (old?.pdf_path) {
      const oldPath = join(uploadsDir, old.pdf_path);
      if (existsSync(oldPath)) unlinkSync(oldPath);
    }
    await pool.query('DELETE FROM modules WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete module error:', err);
    res.status(500).json({ error: 'Gagal hapus modul' });
  }
});

export default router;
