// backend/models/userModel.js
const { getPool } = require('../config/db');
const bcrypt = require('bcryptjs');

const saltRounds = 10;

async function createUser({ name, email, password, role = 'candidate', company = null }) {
  const pool = getPool();
  const hashed = await bcrypt.hash(password, saltRounds);
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password, role, company) VALUES (?, ?, ?, ?, ?)',
    [name, email, hashed, role, company]
  );
  // result.insertId gives created user id
  return { id: result.insertId, name, email, role, company };
}

async function findUserByEmail(email) {
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name, email, password, role, company, companyVerified FROM users WHERE email = ? LIMIT 1', [email]);
  return rows.length ? rows[0] : null;
}

async function findUserById(id) {
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name, email, role, company, companyVerified FROM users WHERE id = ? LIMIT 1', [id]);
  return rows.length ? rows[0] : null;
}

module.exports = { createUser, findUserByEmail, findUserById };
