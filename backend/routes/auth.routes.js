const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');
const { validateUserPayload, PASSWORD_REGEX } = require('../middleware/validate');

// POST /api/auth/register (Normal user signup)
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, address } = req.body;

    const validation = validateUserPayload({ name, email, password, address });
    if (!validation.isValid) {
      return res.status(400).json({ errors: validation.errors });
    }

    // Check existing email
    const existing = await db.query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email.trim()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ errors: { email: 'An account with this email already exists.' } });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const insertRes = await db.query(
      `INSERT INTO users (name, email, password, address, role) 
       VALUES ($1, $2, $3, $4, 'USER') 
       RETURNING id, name, email, address, role, created_at`,
      [name.trim(), email.trim().toLowerCase(), hashedPassword, address.trim()]
    );

    const user = insertRes.rows[0];
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Registration successful! Welcome to the platform.',
      token,
      user
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error during registration.' });
  }
});

// POST /api/auth/login (Single login system for all roles)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const userRes = await db.query(
      `SELECT id, name, email, password, address, role FROM users WHERE LOWER(email) = LOWER($1)`,
      [email.trim()]
    );

    if (userRes.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = userRes.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // If user is a store owner, fetch their store info
    let store = null;
    if (user.role === 'STORE_OWNER') {
      const storeRes = await db.query('SELECT id, name, email, address FROM stores WHERE owner_id = $1 LIMIT 1', [user.id]);
      if (storeRes.rows.length > 0) {
        store = storeRes.rows[0];
      }
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: _, ...userSafe } = user;

    res.json({
      message: 'Login successful.',
      token,
      user: userSafe,
      store
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login.' });
  }
});

// GET /api/auth/me (Get current session user)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const userRes = await db.query(
      `SELECT id, name, email, address, role, created_at FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const user = userRes.rows[0];
    let store = null;
    if (user.role === 'STORE_OWNER') {
      const storeRes = await db.query('SELECT id, name, email, address FROM stores WHERE owner_id = $1 LIMIT 1', [user.id]);
      if (storeRes.rows.length > 0) {
        store = storeRes.rows[0];
      }
    }

    res.json({ user, store });
  } catch (error) {
    console.error('Me endpoint error:', error);
    res.status(500).json({ error: 'Server error.' });
  }
});

// PUT /api/auth/change-password (Update password after logging in)
router.put('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required.' });
    }

    if (!PASSWORD_REGEX.test(newPassword)) {
      return res.status(400).json({
        error: 'New password must be 8-16 characters and contain at least one uppercase letter and one special character.'
      });
    }

    // Verify current password
    const userRes = await db.query('SELECT password FROM users WHERE id = $1', [req.user.id]);
    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, userRes.rows[0].password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    const hashedNew = await bcrypt.hash(newPassword, 10);
    await db.query(
      'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [hashedNew, req.user.id]
    );

    res.json({ message: 'Password updated successfully!' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Server error while updating password.' });
  }
});

module.exports = router;
