// backend/routes/auth.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// clean require — path नक्की check कर
const { createUser, findUserByEmail } = require('../models/userModel');

// constants
const JWT_SECRET = process.env.JWT_SECRET || 'changeme';
const JWT_EXPIRES_IN = '7d';

// health-check
router.get('/ping', (req, res) => res.json({ ok: true, msg: 'auth route ping' }));

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ ok: false, msg: 'name, email and password required' });

    const existing = await findUserByEmail(email);
    if (existing) return res.status(409).json({ ok: false, msg: 'Email already registered' });

    const user = await createUser({ name, email, password, role: role || 'candidate' });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return res.status(201).json({ ok: true, msg: 'User registered', user: { id: user.id, name: user.name, email: user.email, role: user.role }, token });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ ok: false, msg: 'Server error' });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ ok: false, msg: 'email and password required' });

    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ ok: false, msg: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ ok: false, msg: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return res.json({ ok: true, msg: 'Logged in', user: { id: user.id, name: user.name, email: user.email, role: user.role }, token });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ ok: false, msg: 'Server error' });
  }
});

module.exports = router;
