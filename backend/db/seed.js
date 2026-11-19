const bcrypt = require('bcryptjs');
const db = require('./index');

async function seedData() {
  try {
    // Check if users already exist
    const checkRes = await db.query('SELECT COUNT(*) FROM users');
    if (parseInt(checkRes.rows[0].count, 10) > 0) {
      console.log('[Seed] Database already contains records. Skipping seed.');
      return;
    }

    console.log('[Seed] Seeding initial users, stores, and ratings...');
    const hashedPassword = await bcrypt.hash('Admin@12345', 10);

    // 1. Insert Users (Names: 20-60 chars, Password: Admin@12345)
    const adminUser = await db.query(
      `INSERT INTO users (name, email, password, address, role) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [
        'System Administrator Main', 
        'admin@storerate.com', 
        hashedPassword, 
        '100 Innovation Way, Suite 400, Tech District, Silicon Valley, CA 94025', 
        'ADMIN'
      ]
    );

    const owner1 = await db.query(
      `INSERT INTO users (name, email, password, address, role) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [
        'Store Owner Benjamin Vance', 
        'benjamin.owner@storerate.com', 
        hashedPassword, 
        '245 Market Promenade, Retail Block B, Downtown Seattle, WA 98101', 
        'STORE_OWNER'
      ]
    );

    const owner2 = await db.query(
      `INSERT INTO users (name, email, password, address, role) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [
        'Store Owner Clara Oswald', 
        'clara.owner@storerate.com', 
        hashedPassword, 
        '512 Espresso Avenue, North District, Portland, OR 97201', 
        'STORE_OWNER'
      ]
    );

    const user1 = await db.query(
      `INSERT INTO users (name, email, password, address, role) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [
        'Normal User Alexander Hayes', 
        'alexander.user@storerate.com', 
        hashedPassword, 
        '789 Pine Tree Boulevard, Apartment 12B, Austin, TX 78701', 
        'USER'
      ]
    );

    const user2 = await db.query(
      `INSERT INTO users (name, email, password, address, role) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [
        'Normal User Beatrice Collins', 
        'beatrice.user@storerate.com', 
        hashedPassword, 
        '340 Oceanfront Drive, Unit 5, Santa Monica, CA 90401', 
        'USER'
      ]
    );

    // 2. Insert Stores
    const store1 = await db.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [
        'Fresh Valley Gourmet Market',
        'freshvalley@market.com',
        '245 Market Promenade, Retail Block B, Downtown Seattle, WA 98101',
        owner1.rows[0].id
      ]
    );

    const store2 = await db.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [
        'Artisan Coffee Roasters Hub',
        'hello@artisancoffee.com',
        '512 Espresso Avenue, North District, Portland, OR 97201',
        owner2.rows[0].id
      ]
    );

    const store3 = await db.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [
        'Summit Outdoor Gear Outfitters',
        'contact@summitgear.com',
        '880 Mountain Crest Parkway, Boulder, CO 80302',
        null
      ]
    );

    // 3. Insert Ratings
    await db.query(
      `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)`,
      [user1.rows[0].id, store1.rows[0].id, 5]
    );

    await db.query(
      `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)`,
      [user1.rows[0].id, store2.rows[0].id, 4]
    );

    await db.query(
      `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)`,
      [user2.rows[0].id, store1.rows[0].id, 4]
    );

    await db.query(
      `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)`,
      [user2.rows[0].id, store2.rows[0].id, 5]
    );

    console.log('[Seed] Database successfully seeded with demo accounts!');
  } catch (error) {
    console.error('[Seed] Error seeding data:', error);
  }
}

module.exports = { seedData };
