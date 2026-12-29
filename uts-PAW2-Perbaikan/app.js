const hubungkanDatabase = require('./config/database');
const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');
const logger = require('./middlewares/logger');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');
const menuRoutes = require('./routes/menuRoutes');
const kategoriRoutes = require('./routes/kategoriRoutes');
const authRoutes = require('./routes/authRoutes');
const menuController = require('./controllers/menuController');
const User = require('./models/userModel');
const Kategori = require('./models/kategoriModel');

const app = express();
app.disable('x-powered-by');
app.use(logger);
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Authorization', 'Content-Type'],
}));
app.use(express.json({ limit: '24kb' }));
app.use((req, res, next) => {
  req.body ??= {};
  next();
});

app.get('/', (req, res) => res.json({ message: 'API UTS Saji berjalan' }));
app.get('/health', (req, res) => {
  const ok = mongoose.connection.readyState === 1;
  res.status(ok ? 200 : 503).json({ api: 'Saji', mongodb: ok ? 'terhubung' : 'terputus' });
});
app.use('/auth', authRoutes);
app.use('/menu', menuRoutes);
app.use('/kategori', kategoriRoutes);
app.get('/kota', menuController.getCities);
app.use(notFoundHandler);
app.use(errorHandler);

async function initialize() {
  if ((process.env.JWT_SECRET || '').trim().length < 32)
    throw Error('Jalankan npm run setup atau isi JWT_SECRET acak minimal 32 karakter di .env.');
  if (!/^[1-9]\d*[smhd]$/.test(process.env.JWT_EXPIRES_IN || '1h'))
    throw Error('Gunakan JWT_EXPIRES_IN seperti 30m atau 1h.');
  await hubungkanDatabase();
  await Promise.all([User.init(), Kategori.init()]);
}

app.initialize = initialize;

async function start() {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('PORT tidak valid.');
  await initialize();
  const server = app.listen(port, '127.0.0.1', () => {
    console.log('API UTS siap di http://127.0.0.1:' + port);
  });
  server.on('error', err => {
    console.error(err.code === 'EADDRINUSE' ? 'Port sudah dipakai. Hentikan API lama.' : err.code);
    process.exit(1);
  });
}

if (require.main === module) start().catch(err => {
  console.error(err.code === 11000 ? 'Indeks unik gagal dibuat. Periksa duplikasi di database.' : err.message);
  process.exit(1);
});
module.exports = app;
