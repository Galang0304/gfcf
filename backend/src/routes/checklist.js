import { Router } from 'express';
import pool from '../db.js';
import { IMPLEMENTATION_CHECKLIST } from '../constants.js';

const router = Router();

// Get checklist for logged-in user
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM checklist_items WHERE user_id = ?',
      [req.user.id]
    );
    const items = /** @type {any[]} */ (rows);
    if (items.length === 0) {
      // Init with defaults
      for (const item of IMPLEMENTATION_CHECKLIST) {
        await pool.query(
          'INSERT INTO checklist_items (user_id, item_id, label, category, completed) VALUES (?,?,?,?,?)',
          [req.user.id, item.id, item.label, item.category, false]
        );
      }
      return res.json(IMPLEMENTATION_CHECKLIST);
    }
    res.json(items.map(i => ({
      id: i.item_id,
      label: i.label,
      category: i.category,
      completed: !!i.completed,
    })));
  } catch (err) {
    console.error('Get checklist error:', err);
    res.status(500).json({ error: 'Gagal mengambil checklist' });
  }
});

// Toggle checklist item
router.patch('/:itemId', async (req, res) => {
  try {
    const { completed } = req.body;
    await pool.query(
      'UPDATE checklist_items SET completed = ? WHERE user_id = ? AND item_id = ?',
      [completed ? 1 : 0, req.user.id, req.params.itemId]
    );
    const [rows] = await pool.query(
      'SELECT * FROM checklist_items WHERE user_id = ? AND item_id = ?',
      [req.user.id, req.params.itemId]
    );
    const item = /** @type {any[]} */ (rows)[0];
    res.json({ id: item.item_id, label: item.label, category: item.category, completed: !!item.completed });
  } catch (err) {
    console.error('Toggle checklist error:', err);
    res.status(500).json({ error: 'Gagal update checklist' });
  }
});

export default router;
