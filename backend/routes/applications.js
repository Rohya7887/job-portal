// backend/routes/applications.js
const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');
const { getPool } = require('../config/db');

// multer storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '..', 'uploads', 'resumes');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) return cb(new Error('Only pdf/doc/docx allowed'));
    cb(null, true);
  }
});

// POST /api/applications/:jobId/apply
// authenticateToken optional (candidate must be logged in) - require it
router.post('/:jobId/apply', authenticateToken, upload.single('resume'), async (req, res) => {
  try {
    const pool = getPool();
    const jobId = req.params.jobId;
    const candidateId = req.user.id;
    const coverLetter = req.body.coverLetter || null;
    if (!req.file) return res.status(400).json({ ok: false, msg: 'Resume file required (field name: resume)' });

    const resumePath = `/uploads/resumes/${req.file.filename}`; // static served from /uploads
    await pool.query(
      'INSERT INTO applications (job_id, candidate_id, resume_path, cover_letter) VALUES (?, ?, ?, ?)',
      [jobId, candidateId, resumePath, coverLetter]
    );

    return res.status(201).json({ ok: true, msg: 'Applied successfully', resumePath });
  } catch (err) {
    console.error('Apply error:', err);
    return res.status(500).json({ ok: false, msg: 'Server error' });
  }
});

// GET /api/applications/job/:jobId  (employer can view applications for their job)
router.get('/job/:jobId', authenticateToken, async (req, res) => {
  try {
    const pool = getPool();
    const jobId = req.params.jobId;
    // check ownership
    const [jobRows] = await pool.query('SELECT * FROM jobs WHERE id = ? LIMIT 1', [jobId]);
    if (!jobRows.length) return res.status(404).json({ ok: false, msg: 'Job not found' });
    const job = jobRows[0];
    if (Number(job.company_id) !== Number(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ ok: false, msg: 'Not authorized to view applications' });
    }

    const [rows] = await pool.query(
      `SELECT a.*, u.name as candidate_name, u.email as candidate_email
       FROM applications a
       JOIN users u ON a.candidate_id = u.id
       WHERE a.job_id = ?
       ORDER BY a.applied_at DESC`, [jobId]
    );

    return res.json({ ok: true, applications: rows });
  } catch (err) {
    console.error('Get applications error:', err);
    return res.status(500).json({ ok: false, msg: 'Server error' });
  }
});

module.exports = router;
