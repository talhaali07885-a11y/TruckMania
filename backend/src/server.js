const { initDb } = require('./db/init');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const shipmentRoutes = require('./routes/shipmentRoutes');
const fleetRoutes = require('./routes/fleetRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const driverRoutes = require('./routes/driverRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

const origins = [
  'https://truckmania.onrender.com',
  'http://localhost:5173', 'http://127.0.0.1:5173',
  'http://localhost:4173', 'http://127.0.0.1:4173',
];
app.use(cors({
  origin: origins,
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}));
app.use(express.json());
app.use(cookieParser());

// Legacy cookie clients must prove the browser sent the request from a trusted site.
// The React client uses explicit bearer tokens, even if third-party cookies are blocked.
app.use('/api', (req, res, next) => {
  const cookie = req.cookies.tm_token || req.cookies.token;
  if (cookie && !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
      !origins.includes(req.get('Origin'))) {
    return res.status(403).json({ error: 'Untrusted request origin' });
  }
  next();
});

function toSnakeCase(key) {
  return key.replace(/([A-Z])/g, '_$1').toLowerCase();
}

function normalizeBodyKeys(req, _res, next) {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    const normalized = { ...req.body };
    for (const [key, value] of Object.entries(req.body)) {
      const snake = toSnakeCase(key);
      if (!(snake in normalized)) {
        normalized[snake] = value;
      }
    }
    req.body = normalized;
  } else {
    req.body = {};
  }
  next();
}

app.use('/api', normalizeBodyKeys);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/fleet', fleetRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', require('./routes/appRoutes'));

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  console.error('API request failed', status, err.code || err.name);
  res.status(status).json({ error: status === 400 ? 'Invalid request' : 'Request failed' });
});

module.exports = app;

if (require.main === module) initDb()
  .then(() => app.listen(PORT, () => console.log(`TruckMania API running on http://localhost:${PORT}`)))
  .catch((err) => {
    const causes = err.errors?.length ? err.errors : [err];
    for (const cause of causes) {
      const message = (cause.message || cause.name).replace(/postgres(?:ql)?:\/\/\S+/gi, '[redacted]');
      console.error('Database setup failed:', cause.code || '', message);
    }
    process.exit(1);
  });
