// backend/models/jobModel.js
const { getPool } = require('../config/db');

async function createJob({ title, description, company_id, company_name, location, salary_min, salary_max }) {
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO jobs (title, description, company_id, company_name, location, salary_min, salary_max)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [title, description, company_id, company_name, location, salary_min, salary_max]
  );
  const [rows] = await pool.query('SELECT * FROM jobs WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function getJobById(id) {
  const pool = getPool();
  const [rows] = await pool.query('SELECT * FROM jobs WHERE id = ? LIMIT 1', [id]);
  return rows.length ? rows[0] : null;
}

async function updateJob(id, data) {
  const pool = getPool();
  const fields = [];
  const values = [];
  for (const key of ['title','description','location','salary_min','salary_max','company_name']) {
    if (data[key] !== undefined) { fields.push(`${key} = ?`); values.push(data[key]); }
  }
  if (fields.length === 0) return getJobById(id);
  values.push(id);
  await pool.query(`UPDATE jobs SET ${fields.join(', ')} WHERE id = ?`, values);
  return getJobById(id);
}

async function deleteJob(id) {
  const pool = getPool();
  await pool.query('DELETE FROM jobs WHERE id = ?', [id]);
  return true;
}

async function searchJobs({ q, location, minSalary, maxSalary, limit = 50, offset = 0 }) {
  const pool = getPool();
  let sql = 'SELECT * FROM jobs WHERE 1=1';
  const params = [];
  if (q) { sql += ' AND (title LIKE ? OR description LIKE ? OR company_name LIKE ?)'; params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  if (location) { sql += ' AND location = ?'; params.push(location); }
  if (minSalary) { sql += ' AND salary_max >= ?'; params.push(Number(minSalary)); }
  if (maxSalary) { sql += ' AND salary_min <= ?'; params.push(Number(maxSalary)); }
  sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));
  const [rows] = await pool.query(sql, params);
  return rows;
}

module.exports = { createJob, getJobById, updateJob, deleteJob, searchJobs };
