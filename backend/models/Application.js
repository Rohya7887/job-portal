// backend/routes/applications.js
const express = require('express');
const router = express.Router();

// health-check
router.get('/ping', (req, res) => res.json({ ok: true, msg: 'applications route ping' }));

// placeholder apply endpoint
router.post('/:jobId/apply', async (req, res) => {
  // TODO: handle multer resume upload and insert application record
  return res.status(501).json({ ok: false, msg: 'apply not implemented yet' });
});

module.exports = router;
