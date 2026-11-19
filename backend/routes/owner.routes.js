const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

router.use(authenticateToken);
router.use(authorizeRole(['STORE_OWNER']));

// GET /api/store-owner/dashboard - Store Owner Dashboard Data
router.get('/dashboard', async (req, res) => {
  try {
    const ownerId = req.user.id;
    const { sortBy = 'created_at', sortOrder = 'desc', search } = req.query;

    // Find the store assigned to this owner
    const storeRes = await db.query(
      'SELECT id, name, email, address, created_at FROM stores WHERE owner_id = $1 LIMIT 1',
      [ownerId]
    );

    if (storeRes.rows.length === 0) {
      return res.json({
        hasStore: false,
        message: 'No store has been assigned to your account yet. Please contact the administrator.'
      });
    }

    const store = storeRes.rows[0];

    // Compute average rating and count
    const statsRes = await db.query(
      'SELECT ROUND(AVG(rating)::numeric, 1) AS avg_rating, COUNT(id) AS total_ratings FROM ratings WHERE store_id = $1',
      [store.id]
    );

    const averageRating = statsRes.rows[0].avg_rating ? parseFloat(statsRes.rows[0].avg_rating) : null;
    const totalRatings = parseInt(statsRes.rows[0].total_ratings, 10);

    // Sorting fields for user ratings
    const allowedSortFields = {
      name: 'u.name',
      email: 'u.email',
      address: 'u.address',
      rating: 'r.rating',
      created_at: 'r.updated_at'
    };

    const sortField = allowedSortFields[sortBy] || 'r.updated_at';
    const direction = sortOrder.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    let queryText = `
      SELECT 
        r.id AS rating_id,
        r.rating,
        r.updated_at,
        u.id AS user_id,
        u.name AS user_name,
        u.email AS user_email,
        u.address AS user_address
      FROM ratings r
      JOIN users u ON u.id = r.user_id
      WHERE r.store_id = $1
    `;

    const params = [store.id];
    let paramIndex = 2;

    if (search) {
      queryText += ` AND (LOWER(u.name) LIKE $${paramIndex} OR LOWER(u.email) LIKE $${paramIndex} OR LOWER(u.address) LIKE $${paramIndex})`;
      params.push(`%${search.trim().toLowerCase()}%`);
      paramIndex++;
    }

    queryText += ` ORDER BY ${sortField} ${direction}`;

    const ratingsRes = await db.query(queryText, params);

    const usersWhoRated = ratingsRes.rows.map(row => ({
      ratingId: row.rating_id,
      rating: row.rating,
      date: row.updated_at,
      user: {
        id: row.user_id,
        name: row.user_name,
        email: row.user_email,
        address: row.user_address
      }
    }));

    res.json({
      hasStore: true,
      store,
      averageRating,
      totalRatings,
      ratings: usersWhoRated
    });
  } catch (error) {
    console.error('Store owner dashboard error:', error);
    res.status(500).json({ error: 'Server error retrieving store owner dashboard.' });
  }
});

module.exports = router;
