// backend/routes/jobs.js
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { permit } = require('../middleware/role');
const { createJob, getJobById, updateJob, deleteJob, searchJobs } = require('../models/jobModel');

// GET /api/jobs?location=&q=&minSalary=&maxSalary=&limit=&offset=
router.get('/', async (req, res) => {
  try {
    const { q, location, minSalary, maxSalary, limit, offset } = req.query;
    const jobs = await searchJobs({ q, location, minSalary, maxSalary, limit: limit || 50, offset: offset || 0 });
    return res.json({ ok: true, jobs });
  } catch (err) {
    console.error('Get jobs error:', err);
    return res.status(500).json({ ok: false, msg: 'Server error' });
  }
});

// GET /api/jobs/:id
router.get('/:id', async (req, res) => {
  try {
    const job = await getJobById(req.params.id);
    if (!job) return res.status(404).json({ ok: false, msg: 'Job not found' });
    return res.json({ ok: true, job });
  } catch (err) {
    console.error('Get job error:', err);
    return res.status(500).json({ ok: false, msg: 'Server error' });
  }
});

// POST /api/jobs  (employer only)
router.post('/', authenticateToken, permit('employer'), async (req, res) => {
  try {
    const { title, description, location, salary_min, salary_max } = req.body;
    if (!title) return res.status(400).json({ ok: false, msg: 'title required' });

    const company_id = req.user.id;
    const company_name = req.user.company || req.user.email || 'Company';
    const job = await createJob({ title, description, company_id, company_name, location, salary_min, salary_max });
    return res.status(201).json({ ok: true, job });
  } catch (err) {
    console.error('Create job error:', err);
    return res.status(500).json({ ok: false, msg: 'Server error' });
  }
});

// PUT /api/jobs/:id  (employer only — must own the job)
router.put('/:id', authenticateToken, permit('employer'), async (req, res) => {
  try {
    const job = await getJobById(req.params.id);
    if (!job) return res.status(404).json({ ok: false, msg: 'Job not found' });
    if (Number(job.company_id) !== Number(req.user.id)) return res.status(403).json({ ok: false, msg: 'Not allowed to edit this job' });

    const updated = await updateJob(req.params.id, req.body);
    return res.json({ ok: true, job: updated });
  } catch (err) {
    console.error('Update job error:', err);
    return res.status(500).json({ ok: false, msg: 'Server error' });
  }
});

// DELETE /api/jobs/:id  (employer only — must own)
router.delete('/:id', authenticateToken, permit('employer'), async (req, res) => {
  try {
    const job = await getJobById(req.params.id);
    if (!job) return res.status(404).json({ ok: false, msg: 'Job not found' });
    if (Number(job.company_id) !== Number(req.user.id)) return res.status(403).json({ ok: false, msg: 'Not allowed to delete this job' });

    await deleteJob(req.params.id);
    return res.json({ ok: true, msg: 'Job deleted' });
  } catch (err) {
    console.error('Delete job error:', err);
    return res.status(500).json({ ok: false, msg: 'Server error' });
  }
});

module.exports = router;
