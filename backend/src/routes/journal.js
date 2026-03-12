import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// Get journal entries for logged-in user
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM journal_entries WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    const entries = /** @type {any[]} */ (rows).map(r => ({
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
    res.json(entries);
  } catch (err) {
    console.error('Get journal error:', err);
    res.status(500).json({ error: 'Gagal mengambil data jurnal' });
  }
});

// Create journal entry
router.post('/', async (req, res) => {
  try {
    const { date, mealType, food, isCompliant, deviationReason, behavior, physical, nutrition, recipeLink, sleep } = req.body;
    const [result] = await pool.query(
      `INSERT INTO journal_entries 
       (user_id, date, meal_type, food, is_compliant, deviation_reason, behavior, physical,
        nutrition_protein, nutrition_carbs, nutrition_fats, recipe_link,
        sleep_duration, sleep_quality, sleep_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id, date, mealType, food, isCompliant ? 1 : 0,
        deviationReason || null, behavior || null, physical || null,
        nutrition?.protein || null, nutrition?.carbs || null, nutrition?.fats || null,
        recipeLink || null,
        sleep?.duration || null, sleep?.quality || null, sleep?.notes || null,
      ]
    );
    res.status(201).json({ id: result.insertId.toString(), ...req.body });
  } catch (err) {
    console.error('Create journal error:', err);
    res.status(500).json({ error: 'Gagal menyimpan jurnal' });
  }
});

// Delete journal entry
router.delete('/:id', async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM journal_entries WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Delete journal error:', err);
    res.status(500).json({ error: 'Gagal menghapus jurnal' });
  }
});

export default router;
