import { Router } from 'express';
import pool from '../db.js';
import { adminOnly } from '../middleware.js';

const router = Router();

// Admin: Get all parents
router.get('/parents', adminOnly, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.created_at,
              cb.nickname AS child_nickname, cb.diagnosis
       FROM users u
       LEFT JOIN child_biodata cb ON cb.user_id = u.id
       WHERE u.role = 'PARENT'
       ORDER BY u.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('Get parents error:', err);
    res.status(500).json({ error: 'Gagal mengambil data orang tua' });
  }
});

// Admin: Get specific parent's data (biodata + journal)
router.get('/parents/:parentId', adminOnly, async (req, res) => {
  try {
    const parentId = req.params.parentId;

    const [userRows] = await pool.query('SELECT id, name, email FROM users WHERE id = ? AND role = ?', [parentId, 'PARENT']);
    const user = /** @type {any[]} */ (userRows)[0];
    if (!user) return res.status(404).json({ error: 'Orang tua tidak ditemukan' });

    const [bioRows] = await pool.query('SELECT * FROM child_biodata WHERE user_id = ?', [parentId]);
    const bio = /** @type {any[]} */ (bioRows)[0];

    const [journalRows] = await pool.query(
      'SELECT * FROM journal_entries WHERE user_id = ? ORDER BY created_at DESC',
      [parentId]
    );

    const entries = /** @type {any[]} */ (journalRows).map(r => ({
      id: r.id.toString(),
      date: r.date,
      mealType: r.meal_type,
      food: r.food,
      isCompliant: !!r.is_compliant,
      deviationReason: r.deviation_reason || '',
      behavior: r.behavior || '',
      physical: r.physical || '',
      nutrition: {
        protein: r.nutrition_protein || '',
        carbs: r.nutrition_carbs || '',
        fats: r.nutrition_fats || '',
      },
      recipeLink: r.recipe_link || '',
      sleep: {
        duration: r.sleep_duration || '',
        quality: r.sleep_quality || '',
        notes: r.sleep_notes || '',
      },
    }));

    res.json({
      user,
      biodata: bio ? {
        fullName: bio.full_name,
        nickname: bio.nickname,
        birthDate: bio.birth_date ? new Date(bio.birth_date).toISOString().split('T')[0] : '',
        diagnosis: bio.diagnosis || '',
        allergies: bio.allergies || '',
        specialNotes: bio.special_notes || '',
        adminNotes: bio.admin_notes || '',
      } : null,
      entries,
    });
  } catch (err) {
    console.error('Get parent detail error:', err);
    res.status(500).json({ error: 'Gagal mengambil data' });
  }
});

// Admin: Update admin notes for a parent
router.put('/parents/:parentId/notes', adminOnly, async (req, res) => {
  try {
    const parentId = req.params.parentId;
    const { adminNotes } = req.body;
    const [existing] = await pool.query('SELECT id FROM child_biodata WHERE user_id = ?', [parentId]);
    if (/** @type {any[]} */ (existing).length > 0) {
      await pool.query('UPDATE child_biodata SET admin_notes = ? WHERE user_id = ?', [adminNotes, parentId]);
    } else {
      await pool.query('INSERT INTO child_biodata (user_id, admin_notes) VALUES (?, ?)', [parentId, adminNotes]);
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Save admin notes error:', err);
    res.status(500).json({ error: 'Gagal menyimpan catatan' });
  }
});

export default router;
