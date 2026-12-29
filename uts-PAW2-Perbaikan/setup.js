const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');

const file = path.join(__dirname, '.env');
const secret = () => crypto.randomBytes(48).toString('hex');
const example = fs.readFileSync(path.join(__dirname, '.env.example'), 'utf8');
if (!fs.existsSync(file)) {
  fs.writeFileSync(file, example.replace('JWT_SECRET=', 'JWT_SECRET=' + secret()), {
    flag: 'wx', mode: 0o600,
  });
  console.log('.env dibuat. Gunakan DB_URI dari .env UTS lama bila berbeda.');
} else {
  console.log('.env sudah ada. Isi sebelumnya dipertahankan.');
  const { parse } = require('dotenv');
  const env = parse(fs.readFileSync(file));
  if (!env.JWT_SECRET) {
    fs.appendFileSync(file, '\nJWT_SECRET=' + secret() + '\n');
    console.log('JWT_SECRET acak ditambahkan.');
  }
}
console.log('Jangan jadikan .env bagian dari pengumpulan kode.');
