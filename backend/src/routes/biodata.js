import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// Get biodata for logged-in user
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM child_biodata WHERE user_id = ? LIMIT 1',
      [req.user.id]
    );
    const row = /** @type {any[]} */ (rows)[0];
    if (!row) {
      return res.json(null);
    }
    res.json({
      fullName: row.full_name,
      nickname: row.nickname,
      birthDate: row.birth_date ? new Date(row.birth_date).toISOString().split('T')[0] : '',
      diagnosis: row.diagnosis || '',
      allergies: row.allergies || '',
      specialNotes: row.special_notes || '',
      adminNotes: row.admin_notes || '',
    });
  } catch (err) {
    console.error('Get biodata error:', err);
    res.status(500).json({ error: 'Gagal mengambil biodata' });
  }
});

// Save/update biodata
router.put('/', async (req, res) => {
  try {
    const { fullName, nickname, birthDate, diagnosis, allergies, specialNotes } = req.body;
    const [existing] = await pool.query(
      'SELECT id FROM child_biodata WHERE user_id = ?',
      [req.user.id]
    );
    if (/** @type {any[]} */ (existing).length > 0) {
      await pool.query(
        `UPDATE child_biodata SET full_name=?, nickname=?, birth_date=?, diagnosis=?, allergies=?, special_notes=? WHERE user_id=?`,
        [fullName, nickname, birthDate || null, diagnosis, allergies, specialNotes, req.user.id]
      );
    } else {
      await pool.query(
        `INSERT INTO child_biodata (user_id, full_name, nickname, birth_date, diagnosis, allergies, special_notes) VALUES (?,?,?,?,?,?,?)`,
        [req.user.id, fullName, nickname, birthDate || null, diagnosis, allergies, specialNotes]
      );
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Save biodata error:', err);
    res.status(500).json({ error: 'Gagal menyimpan biodata' });
  }
});

export default router;
