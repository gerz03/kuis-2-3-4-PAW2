const mongoose = require('mongoose');
const hubungkanDatabase = require('./config/database');
const User = require('./models/userModel');
const { normalizeUsername } = require('./validation');

async function buatAdmin() {
  const username = normalizeUsername(process.argv[2]);
  if (!username) throw Error('Perintah: npm run buat-admin -- username');
  await hubungkanDatabase();
  const hasil = await User.updateOne({ username }, { $set: { role: 'admin' } });
  if (!hasil.matchedCount) throw Error('Username belum terdaftar di database aktif. Buat akun dulu di Saji.');
  console.log(username, 'sekarang admin. Keluar dan masuk kembali di Saji.');
}
buatAdmin().catch(err => { console.error(err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
