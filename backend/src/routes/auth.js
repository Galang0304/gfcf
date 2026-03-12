import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db.js';

const router = Router();

// Register (orang tua only)
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, childFullName, childNickname, childBirthDate, childDiagnosis, childAllergies, childNotes } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Semua field wajib diisi' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password minimal 6 karakter' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (/** @type {any[]} */ (existing).length > 0) {
      return res.status(409).json({ error: 'Email sudah terdaftar' });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hash, 'PARENT']
    );

    const userId = result.insertId;

    // Insert child biodata if provided
    if (childFullName || childNickname || childBirthDate || childDiagnosis || childAllergies || childNotes) {
      await pool.query(
        'INSERT INTO child_biodata (user_id, full_name, nickname, birth_date, diagnosis, allergies, special_notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [userId, childFullName || name, childNickname || '', childBirthDate || null, childDiagnosis || '', childAllergies || '', childNotes || '']
      );
    }

    const token = jwt.sign(
      { id: userId, name, email, role: 'PARENT' },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      token,
      user: { id: userId, name, email, role: 'PARENT' }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Gagal mendaftar' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan password wajib diisi' });
    }

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = /** @type {any[]} */ (rows)[0];
    if (!user) {
      return res.status(401).json({ error: 'Email atau password salah' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Email atau password salah' });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Gagal login' });
  }
});

// Get current user
router.get('/me', async (req, res) => {
  res.json({ user: req.user });
});

export default router;
