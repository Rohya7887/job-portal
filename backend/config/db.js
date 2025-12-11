// backend/config/db.js
const mysql = require('mysql2/promise');
require('dotenv').config();

const {
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_NAME
} = process.env;

let pool;

const initDB = async () => {
  try {
    pool = mysql.createPool({
      host: DB_HOST || 'localhost',
      port: DB_PORT ? Number(DB_PORT) : 3306,
      user: DB_USER,
      password: DB_PASSWORD,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // ensure database exists and switch to it
    const connection = await pool.getConnection();
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`);
    await connection.query(`USE \`${DB_NAME}\`;`);
    connection.release();

    console.log('MySQL pool created and database ready:', DB_NAME);
    return pool;
  } catch (err) {
    console.error('MySQL connection error:', err);
    throw err;
  }
};

const getPool = () => {
  if (!pool) throw new Error('Pool not initialized. Call initDB first.');
  return pool;
};

module.exports = { initDB, getPool };
