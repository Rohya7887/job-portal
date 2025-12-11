const express = require('express');
const router = express.Router();

router.get('/ping', (req, res) => res.json({ ok: true, msg: 'admin route ping' }));

// TODO: implement admin endpoints
module.exports = router;
