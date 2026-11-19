const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config();

let pool = null;
let isInMemory = false;

const connectionString = process.env.DATABASE_URL || 
  `postgresql://${process.env.PGUSER || 'postgres'}:${process.env.PGPASSWORD || 'postgres'}@${process.env.PGHOST || 'localhost'}:${process.env.PGPORT || 5432}/${process.env.PGDATABASE || 'storerate_db'}`;

async function initializeDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  // Try real PostgreSQL connection first
  try {
    const isCloudOrProd = 
      process.env.NODE_ENV === 'production' || 
      connectionString.includes('sslmode=require') ||
      connectionString.includes('neon.tech') ||
      connectionString.includes('supabase.co') ||
      connectionString.includes('render.com') ||
      connectionString.includes('railway.app') ||
      connectionString.includes('aivencloud.com');

    const poolConfig = {
      connectionString,
      connectionTimeoutMillis: 15000,
      idleTimeoutMillis: 30000,
      max: 20,
      ...(isCloudOrProd ? { ssl: { rejectUnauthorized: false } } : {})
    };

    const realPool = new Pool(poolConfig);
    const client = await realPool.connect();
    console.log(`[DB] Successfully connected to PostgreSQL database at ${realPool.options.host || 'specified host'}`);
    
    // Execute schema
    await client.query(schemaSql);
    console.log('[DB] PostgreSQL schema verified and up-to-date.');
    client.release();

    pool = realPool;
    isInMemory = false;
    return;
  } catch (err) {
    console.warn(`[DB] Notice: Real PostgreSQL not reached (${err.message}).`);
    console.log('[DB] Switching to in-memory PostgreSQL emulator (pg-mem) for seamless local execution.');
  }

  // Graceful fallback to pg-mem
  try {
    const { newDb, DataType } = require('pg-mem');
    const db = newDb();

    // Register PostgreSQL helper functions
    db.public.registerFunction({
      name: 'length',
      args: [DataType.text],
      returns: DataType.integer,
      implementation: (str) => (str !== null && str !== undefined ? String(str).length : null)
    });

    db.public.registerFunction({
      name: 'char_length',
      args: [DataType.text],
      returns: DataType.integer,
      implementation: (str) => (str !== null && str !== undefined ? String(str).length : null)
    });

    db.public.registerFunction({
      name: 'round',
      args: [DataType.float, DataType.integer],
      returns: DataType.float,
      implementation: (v, p) => (v !== null && v !== undefined ? Math.round(v * Math.pow(10, p)) / Math.pow(10, p) : null)
    });

    db.public.registerFunction({
      name: 'round',
      args: [DataType.decimal, DataType.integer],
      returns: DataType.decimal,
      implementation: (v, p) => (v !== null && v !== undefined ? Math.round(v * Math.pow(10, p)) / Math.pow(10, p) : null)
    });

    db.public.registerFunction({
      name: 'round',
      args: [DataType.float],
      returns: DataType.float,
      implementation: (v) => (v !== null && v !== undefined ? Math.round(v) : null)
    });

    // Execute schema in memory
    db.public.none(schemaSql);
    const pgMemPool = db.adapters.createPg().Pool;
    pool = new pgMemPool();
    isInMemory = true;
    console.log('[DB] In-memory PostgreSQL instance ready with full schema.');
  } catch (memErr) {
    console.error('[DB] Critical error initializing database:', memErr);
    throw memErr;
  }
}

module.exports = {
  query: (text, params) => {
    if (!pool) {
      throw new Error('Database pool not initialized. Call initializeDatabase() first.');
    }
    return pool.query(text, params);
  },
  initializeDatabase,
  isInMemory: () => isInMemory,
  getPool: () => pool
};
