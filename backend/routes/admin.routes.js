const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { validateUserPayload, validateStorePayload } = require('../middleware/validate');

// All routes in this file require ADMIN role
router.use(authenticateToken);
router.use(authorizeRole(['ADMIN']));

// GET /api/admin/dashboard - Stats for Admin Dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const userCountRes = await db.query('SELECT COUNT(*) AS total FROM users');
    const storeCountRes = await db.query('SELECT COUNT(*) AS total FROM stores');
    const ratingCountRes = await db.query('SELECT COUNT(*) AS total FROM ratings');

    res.json({
      totalUsers: parseInt(userCountRes.rows[0].total, 10),
      totalStores: parseInt(storeCountRes.rows[0].total, 10),
      totalRatings: parseInt(ratingCountRes.rows[0].total, 10)
    });
  } catch (error) {
    console.error('Admin dashboard stats error:', error);
    res.status(500).json({ error: 'Server error retrieving dashboard stats.' });
  }
});

// GET /api/admin/users - List users with filters, sorting, and Store Owner ratings
router.get('/users', async (req, res) => {
  try {
    const { name, email, address, role, search, sortBy = 'created_at', sortOrder = 'desc' } = req.query;

    const allowedSortFields = {
      name: 'u.name',
      email: 'u.email',
      address: 'u.address',
      role: 'u.role',
      created_at: 'u.created_at',
      rating: 's.store_rating'
    };

    const sortField = allowedSortFields[sortBy] || 'u.created_at';
    const direction = sortOrder.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    let queryText = `
      SELECT 
        u.id AS user_id, 
        u.name AS user_name, 
        u.email AS user_email, 
        u.address AS user_address, 
        u.role AS user_role, 
        u.created_at AS user_created_at,
        s.id AS store_id,
        s.name AS store_name,
        s.store_rating,
        s.store_rating_count
      FROM users u
      LEFT JOIN (
        SELECT 
          st.id,
          st.name,
          st.owner_id,
          ROUND(AVG(rt.rating)::numeric, 1) AS store_rating,
          COUNT(rt.id) AS store_rating_count
        FROM stores st
        LEFT JOIN ratings rt ON rt.store_id = st.id
        GROUP BY st.id, st.name, st.owner_id
      ) s ON s.owner_id = u.id
      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    if (search) {
      queryText += ` AND (LOWER(u.name) LIKE $${paramIndex} OR LOWER(u.email) LIKE $${paramIndex} OR LOWER(u.address) LIKE $${paramIndex})`;
      params.push(`%${search.trim().toLowerCase()}%`);
      paramIndex++;
    }

    if (name) {
      queryText += ` AND LOWER(u.name) LIKE $${paramIndex}`;
      params.push(`%${name.trim().toLowerCase()}%`);
      paramIndex++;
    }

    if (email) {
      queryText += ` AND LOWER(u.email) LIKE $${paramIndex}`;
      params.push(`%${email.trim().toLowerCase()}%`);
      paramIndex++;
    }

    if (address) {
      queryText += ` AND LOWER(u.address) LIKE $${paramIndex}`;
      params.push(`%${address.trim().toLowerCase()}%`);
      paramIndex++;
    }

    if (role && role !== 'ALL') {
      queryText += ` AND u.role = $${paramIndex}`;
      params.push(role);
      paramIndex++;
    }

    queryText += ` ORDER BY ${sortField} ${direction} NULLS LAST`;

    const result = await db.query(queryText, params);

    const formattedUsers = result.rows.map(row => ({
      id: row.user_id,
      name: row.user_name,
      email: row.user_email,
      address: row.user_address,
      role: row.user_role,
      createdAt: row.user_created_at,
      store: row.store_id ? {
        id: row.store_id,
        name: row.store_name,
        rating: row.store_rating ? parseFloat(row.store_rating) : null,
        ratingCount: parseInt(row.store_rating_count, 10) || 0
      } : null,
      rating: row.user_role === 'STORE_OWNER' && row.store_rating ? parseFloat(row.store_rating) : null
    }));

    res.json({ users: formattedUsers });
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({ error: 'Server error retrieving users.' });
  }
});

// POST /api/admin/users - Add new user (ADMIN, USER, STORE_OWNER)
router.post('/users', async (req, res) => {
  try {
    const { name, email, password, address, role = 'USER' } = req.body;

    const validRoles = ['ADMIN', 'USER', 'STORE_OWNER'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ errors: { role: 'Role must be ADMIN, USER, or STORE_OWNER.' } });
    }

    const validation = validateUserPayload({ name, email, password, address });
    if (!validation.isValid) {
      return res.status(400).json({ errors: validation.errors });
    }

    const existing = await db.query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email.trim()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ errors: { email: 'User with this email already exists.' } });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.query(
      `INSERT INTO users (name, email, password, address, role) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, name, email, address, role, created_at`,
      [name.trim(), email.trim().toLowerCase(), hashedPassword, address.trim(), role]
    );

    res.status(201).json({
      message: `User created successfully as ${role}.`,
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Admin create user error:', error);
    res.status(500).json({ error: 'Server error creating user.' });
  }
});

// GET /api/admin/stores - List stores with ratings, owner details, filtering, and sorting
router.get('/stores', async (req, res) => {
  try {
    const { name, email, address, search, sortBy = 'created_at', sortOrder = 'desc' } = req.query;

    const allowedSortFields = {
      name: 's.name',
      email: 's.email',
      address: 's.address',
      created_at: 's.created_at',
      rating: 'sr.overall_rating'
    };

    const sortField = allowedSortFields[sortBy] || 's.created_at';
    const direction = sortOrder.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    let queryText = `
      SELECT 
        s.id AS store_id,
        s.name AS store_name,
        s.email AS store_email,
        s.address AS store_address,
        s.created_at AS store_created_at,
        s.owner_id,
        u.name AS owner_name,
        u.email AS owner_email,
        sr.overall_rating,
        sr.rating_count
      FROM stores s
      LEFT JOIN users u ON u.id = s.owner_id
      LEFT JOIN (
        SELECT 
          store_id, 
          ROUND(AVG(rating)::numeric, 1) AS overall_rating, 
          COUNT(id) AS rating_count
        FROM ratings
        GROUP BY store_id
      ) sr ON sr.store_id = s.id
      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    if (search) {
      queryText += ` AND (LOWER(s.name) LIKE $${paramIndex} OR LOWER(s.email) LIKE $${paramIndex} OR LOWER(s.address) LIKE $${paramIndex})`;
      params.push(`%${search.trim().toLowerCase()}%`);
      paramIndex++;
    }

    if (name) {
      queryText += ` AND LOWER(s.name) LIKE $${paramIndex}`;
      params.push(`%${name.trim().toLowerCase()}%`);
      paramIndex++;
    }

    if (email) {
      queryText += ` AND LOWER(s.email) LIKE $${paramIndex}`;
      params.push(`%${email.trim().toLowerCase()}%`);
      paramIndex++;
    }

    if (address) {
      queryText += ` AND LOWER(s.address) LIKE $${paramIndex}`;
      params.push(`%${address.trim().toLowerCase()}%`);
      paramIndex++;
    }

    queryText += ` ORDER BY ${sortField} ${direction} NULLS LAST`;

    const result = await db.query(queryText, params);

    const stores = result.rows.map(row => ({
      id: row.store_id,
      name: row.store_name,
      email: row.store_email,
      address: row.store_address,
      createdAt: row.store_created_at,
      rating: row.overall_rating ? parseFloat(row.overall_rating) : null,
      ratingCount: parseInt(row.rating_count, 10) || 0,
      owner: row.owner_id ? {
        id: row.owner_id,
        name: row.owner_name,
        email: row.owner_email
      } : null
    }));

    res.json({ stores });
  } catch (error) {
    console.error('Admin get stores error:', error);
    res.status(500).json({ error: 'Server error retrieving stores.' });
  }
});

// POST /api/admin/stores - Add new store
router.post('/stores', async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    const validation = validateStorePayload({ name, email, address });
    if (!validation.isValid) {
      return res.status(400).json({ errors: validation.errors });
    }

    const existing = await db.query('SELECT id FROM stores WHERE LOWER(email) = LOWER($1)', [email.trim()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ errors: { email: 'A store with this email already exists.' } });
    }

    let validOwnerId = null;
    if (ownerId) {
      const ownerCheck = await db.query('SELECT id FROM users WHERE id = $1 AND role = $2', [ownerId, 'STORE_OWNER']);
      if (ownerCheck.rows.length === 0) {
        return res.status(400).json({ errors: { ownerId: 'Selected user is not a valid Store Owner.' } });
      }
      validOwnerId = ownerId;
    }

    const insertRes = await db.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address, owner_id, created_at`,
      [name.trim(), email.trim().toLowerCase(), address.trim(), validOwnerId]
    );

    res.status(201).json({
      message: 'Store added successfully.',
      store: insertRes.rows[0]
    });
  } catch (error) {
    console.error('Admin create store error:', error);
    res.status(500).json({ error: 'Server error creating store.' });
  }
});

// GET /api/admin/store-owners - Get available store owners for assignment
router.get('/store-owners', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT u.id, u.name, u.email, s.id AS assigned_store_id, s.name AS assigned_store_name
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       WHERE u.role = 'STORE_OWNER'
       ORDER BY u.name ASC`
    );

    res.json({ storeOwners: result.rows });
  } catch (error) {
    console.error('Admin get store owners error:', error);
    res.status(500).json({ error: 'Server error retrieving store owners.' });
  }
});

module.exports = router;
