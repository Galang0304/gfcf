import { Router } from 'express';
import pool from '../db.js';
import { adminOnly } from '../middleware.js';

const router = Router();

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

// Helper: convert DB rows to structured weeks array
function rowsToWeeks(rows) {
  const weeksMap = {};
  for (const row of rows) {
    if (!weeksMap[row.week_number]) {
      weeksMap[row.week_number] = { weekNumber: row.week_number, days: {} };
    }
    weeksMap[row.week_number].days[row.day_name] = {
      pagi: row.pagi,
      siang: row.siang,
      sore: row.sore,
      malam: row.malam,
    };
  }
  return Object.values(weeksMap).sort((a, b) => a.weekNumber - b.weekNumber);
}

// GET /api/rotation — get current user's rotation (for parents)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT week_number, day_name, pagi, siang, sore, malam FROM rotation_menus WHERE user_id = ? ORDER BY week_number, FIELD(day_name, "Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu")',
      [req.user.id]
    );
    res.json({ weeks: rowsToWeeks(rows) });
  } catch (err) {
    console.error('Get rotation error:', err);
    res.status(500).json({ error: 'Gagal memuat rotasi' });
  }
});

// GET /api/rotation/user/:userId — admin gets a specific user's rotation
router.get('/user/:userId', adminOnly, async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const [rows] = await pool.query(
      'SELECT week_number, day_name, pagi, siang, sore, malam FROM rotation_menus WHERE user_id = ? ORDER BY week_number, FIELD(day_name, "Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu")',
      [userId]
    );
    res.json({ weeks: rowsToWeeks(rows) });
  } catch (err) {
    console.error('Get user rotation error:', err);
    res.status(500).json({ error: 'Gagal memuat rotasi' });
  }
});

// PUT /api/rotation/user/:userId — admin saves rotation for a specific user
// Body: { weeks: [{ weekNumber, days: { "Senin": { pagi, siang, sore, malam }, ... } }, ...] }
router.put('/user/:userId', adminOnly, async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const { weeks } = req.body;

    if (!Array.isArray(weeks)) {
      return res.status(400).json({ error: 'Format data tidak valid' });
    }

    // Delete existing and re-insert
    await pool.query('DELETE FROM rotation_menus WHERE user_id = ?', [userId]);

    for (const week of weeks) {
      for (const [dayName, menu] of Object.entries(week.days)) {
        if (!DAYS.includes(dayName)) continue;
        await pool.query(
          'INSERT INTO rotation_menus (user_id, week_number, day_name, pagi, siang, sore, malam) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [userId, week.weekNumber, dayName, menu.pagi || '', menu.siang || '', menu.sore || '', menu.malam || '']
        );
      }
    }

    res.json({ message: 'Rotasi berhasil disimpan' });
  } catch (err) {
    console.error('Save rotation error:', err);
    res.status(500).json({ error: 'Gagal menyimpan rotasi' });
  }
});

export default router;
