const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');
const { validateRatingPayload } = require('../middleware/validate');

// Helper to extract user ID from optional token
function getOptionalUserId(req) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded.id;
  } catch (err) {
    return null;
  }
}

// GET /api/stores - List all stores with overall rating and user's submitted rating
router.get('/', async (req, res) => {
  try {
    const currentUserId = getOptionalUserId(req) || -1;
    const { search, name, address, sortBy = 'name', sortOrder = 'asc' } = req.query;

    const allowedSortFields = {
      name: 's.name',
      address: 's.address',
      overall_rating: 'sr.overall_rating',
      user_rating: 'ur.rating',
      created_at: 's.created_at'
    };

    const sortField = allowedSortFields[sortBy] || 's.name';
    const direction = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    let queryText = `
      SELECT 
        s.id AS store_id,
        s.name AS store_name,
        s.email AS store_email,
        s.address AS store_address,
        s.created_at AS store_created_at,
        sr.overall_rating,
        sr.rating_count,
        ur.rating AS user_submitted_rating
      FROM stores s
      LEFT JOIN (
        SELECT 
          store_id, 
          ROUND(AVG(rating)::numeric, 1) AS overall_rating, 
          COUNT(id) AS rating_count
        FROM ratings
        GROUP BY store_id
      ) sr ON sr.store_id = s.id
      LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
      WHERE 1=1
    `;

    const params = [currentUserId];
    let paramIndex = 2;

    if (search) {
      queryText += ` AND (LOWER(s.name) LIKE $${paramIndex} OR LOWER(s.address) LIKE $${paramIndex})`;
      params.push(`%${search.trim().toLowerCase()}%`);
      paramIndex++;
    }

    if (name) {
      queryText += ` AND LOWER(s.name) LIKE $${paramIndex}`;
      params.push(`%${name.trim().toLowerCase()}%`);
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
      overallRating: row.overall_rating ? parseFloat(row.overall_rating) : null,
      ratingCount: parseInt(row.rating_count, 10) || 0,
      userSubmittedRating: row.user_submitted_rating ? parseInt(row.user_submitted_rating, 10) : null
    }));

    res.json({ stores });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ error: 'Server error retrieving stores.' });
  }
});

// POST /api/stores/:id/rating - Submit or modify a store rating (1-5)
router.post('/:id/rating', authenticateToken, async (req, res) => {
  try {
    const storeId = parseInt(req.params.id, 10);
    const userId = req.user.id;
    const { rating } = req.body;

    const validation = validateRatingPayload(rating);
    if (!validation.isValid) {
      return res.status(400).json({ error: validation.error });
    }

    // Verify store exists
    const storeCheck = await db.query('SELECT id, name FROM stores WHERE id = $1', [storeId]);
    if (storeCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found.' });
    }

    // Check if rating already exists for this user and store
    const existingRating = await db.query(
      'SELECT id, rating FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    let isModified = false;
    let savedRating;

    if (existingRating.rows.length > 0) {
      // Update existing rating
      const updateRes = await db.query(
        'UPDATE ratings SET rating = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [validation.rating, existingRating.rows[0].id]
      );
      savedRating = updateRes.rows[0];
      isModified = true;
    } else {
      // Insert new rating
      const insertRes = await db.query(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3) RETURNING *',
        [userId, storeId, validation.rating]
      );
      savedRating = insertRes.rows[0];
    }

    // Fetch updated overall rating for store
    const statsRes = await db.query(
      'SELECT ROUND(AVG(rating)::numeric, 1) AS overall_rating, COUNT(id) AS rating_count FROM ratings WHERE store_id = $1',
      [storeId]
    );

    const overallRating = statsRes.rows[0].overall_rating ? parseFloat(statsRes.rows[0].overall_rating) : null;
    const ratingCount = parseInt(statsRes.rows[0].rating_count, 10) || 0;

    res.json({
      message: isModified ? 'Rating updated successfully!' : 'Rating submitted successfully!',
      rating: savedRating.rating,
      overallRating,
      ratingCount,
      storeId
    });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ error: 'Server error saving rating.' });
  }
});

module.exports = router;
