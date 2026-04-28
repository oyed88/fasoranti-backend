require('dotenv').config();

const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const helmet   = require('helmet');
const morgan   = require('morgan');

const app = express();

// ── Middleware ────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(morgan('dev'));

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/surveys', require('./routes/survey'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Fasoranti Platform is running!' });
});

// ── Start ─────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅  Database connected!');

    // Auto-create admin on first run
    const Admin = require('./models/Admin');
    const exists = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
    if (!exists) {
      await Admin.create({
        name     : 'Dr. Taiwo Olumide Fasoranti',
        email    : process.env.ADMIN_EMAIL,
        password : process.env.ADMIN_PASSWORD,
        role     : 'superadmin'
      });
      console.log('✅  Admin account created!');
      console.log('    Email    → ' + process.env.ADMIN_EMAIL);
      console.log('    Password → ' + process.env.ADMIN_PASSWORD);
    }

    app.listen(process.env.PORT || 5000, () => {
      console.log('🚀  Server running → http://localhost:' + (process.env.PORT || 5000));
      console.log('    Test here  → http://localhost:' + (process.env.PORT || 5000) + '/api/health');
    });
  })
  .catch(err => {
    console.error('❌  Database connection failed!');
    console.error('    Make sure MongoDB is running on your PC.');
    console.error('    Error:', err.message);
    process.exit(1);
  });