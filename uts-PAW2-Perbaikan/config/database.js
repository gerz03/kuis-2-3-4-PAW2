const mongoose = require('mongoose');
const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });

async function hubungkanDatabase() {
  if (!process.env.DB_URI) throw Error('DB_URI belum diisi. Jalankan npm run setup dan periksa .env backend.');
  try {
    await mongoose.connect(process.env.DB_URI, { serverSelectionTimeoutMS: 7000 });
  } catch (err) {
    if (err.code === 18 || /authenticat/i.test(err.message)) {
      throw Error('Autentikasi MongoDB gagal. Periksa database user dan kata sandi di DB_URI.');
    }
    throw Error('MongoDB tidak terhubung. Periksa layanan MongoDB, DB_URI, atau akses IP Atlas.');
  }
  console.log('Terhubung ke MongoDB. Database aktif: ' + mongoose.connection.name);
}
module.exports = hubungkanDatabase;
