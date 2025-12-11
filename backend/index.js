// backend/index.js (diagnostic-friendly)
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { initDB } = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const startServer = async () => {
  try {
    await initDB();

    // list of route paths to check
    const routesToCheck = [
      { path: './routes/auth', name: 'auth' },
      { path: './routes/jobs', name: 'jobs' },
      { path: './routes/applications', name: 'applications' },
      { path: './routes/admin', name: 'admin' }
    ];

    for (const r of routesToCheck) {
      try {
        const mod = require(r.path);
        console.log(`Route "${r.name}" require type:`, typeof mod);
      } catch (err) {
        console.error(`Failed to require route "${r.name}" (path: ${r.path}):`, err);
      }
    }

    // require routers (again) and validate
    const authRouter = require('./routes/auth');
    const jobsRouter = require('./routes/jobs');
    const applicationsRouter = require('./routes/applications');
    const adminRouter = require('./routes/admin');

    const bad = [];
    if (typeof authRouter !== 'function') bad.push('auth');
    if (typeof jobsRouter !== 'function') bad.push('jobs');
    if (typeof applicationsRouter !== 'function') bad.push('applications');
    if (typeof adminRouter !== 'function') bad.push('admin');

    if (bad.length > 0) {
      console.error('One or more route modules did not export an express Router function:', bad);
      process.exit(1);
    }

    app.use('/api/auth', authRouter);
    app.use('/api/jobs', jobsRouter);
    app.use('/api/applications', applicationsRouter);
    app.use('/api/admin', adminRouter);

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
};

startServer();
