const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { randomBytes } = require('node:crypto');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../app');
const User = require('../models/userModel');
const { validateMenu, validateAccount } = require('../validation');

const secret = randomBytes(32).toString('hex');
process.env.JWT_SECRET = secret;
process.env.JWT_EXPIRES_IN = '1h';
const dbName = 'saji_test_' + randomBytes(12).toString('hex');
const username = 'penguji';
const data = { username, password: 'SandiUji123' };
let server, base, token, adminToken, category, item, menu;

before(async () => {
  // Sengaja memakai MongoDB lokal, dengan nama database acak terpisah dari DB_URI.
  await mongoose.connect('mongodb://127.0.0.1:27017/' + dbName, { serverSelectionTimeoutMS: 5000 });
  await Promise.all([User.init(), require('../models/kategoriModel').init()]);
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});

after(async () => {
  server?.close();
  if (mongoose.connection.readyState === 1 && mongoose.connection.name === dbName) {
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
});

async function call(path, status, method = 'GET', body, bearer) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(bearer && { Authorization: 'Bearer ' + bearer }) },
    body: JSON.stringify(body),
  });
  const result = await res.text();
  assert.equal(res.status, status, method + ' ' + path + ' ' + result);
  return result ? JSON.parse(result) : null;
}

test('Form register dan alamat bersarang', () => {
  assert.ok(validateAccount({ ...data, confirm: 'berbeda' }, true).confirm);
  assert.ok(validateAccount({ ...data, username: '?' }, true).username);
  const errors = validateMenu({ harga: '1.5', alamat: { kota: ' ' } });
  assert.ok(errors.harga && errors['alamat.kota'] && errors['alamat.jalan']);
});

test('Daftar menolak sandi lemah, username ganda, dan mengabaikan role admin dari klien', async () => {
  await call('/auth/register', 400, 'POST', { ...data, password: '123' });
  const user = await call('/auth/register', 201, 'POST', { ...data, role: 'admin' });
  assert.equal(user.role, 'user');
  assert.equal(user.password, undefined);
  await call('/auth/register', 409, 'POST', { ...data, username: username.toUpperCase() });
});

test('Login, pemeriksaan JWT, dan penolakan token kedaluwarsa', async () => {
  await call('/auth/login', 401, 'POST', { ...data, password: 'Salah123' });
  ({ token } = await call('/auth/login', 200, 'POST', data));
  const user = await call('/auth/me', 200, 'GET', undefined, token);
  assert.equal(user.username, username);
  assert.ok(Date.parse(user.berlakuSampai) > Date.now());
  const klaim = jwt.verify(token, secret);
  assert.equal(klaim.role, 'user');
  assert.equal(klaim.password, undefined);
  assert.equal(Object.hasOwn(user, 'password'), false);
  assert.equal(user.password, undefined);
  const expired = jwt.sign({ id: user.id }, secret, { issuer: 'saji-uts', expiresIn: -10 });
  await call('/auth/me', 401, 'GET', undefined, expired);
  await call('/auth/me', 401, 'GET', undefined, token + 'abc');
});

test('Pengunjung dapat melihat daftar tetapi tidak dapat mengubahnya', async () => {
  await call('/menu', 200);
  await call('/menu', 401, 'POST', {});
  await call('/menu/123', 401, 'PUT', {});
  await call('/menu/123', 401, 'DELETE');
  await call('/kategori', 401, 'POST', {});
});

test('Data pendukung khusus admin. Kode unik dan kategori dapat diubah', async () => {
  await call('/kategori', 403, 'POST', { kode: 'UJI', nama: 'Contoh' }, token);
  const admin = { ...data, username: 'pengelola' };
  await call('/auth/register', 201, 'POST', admin);
  await User.updateOne({ username: admin.username }, { $set: { role: 'admin' } });
  ({ token: adminToken } = await call('/auth/login', 200, 'POST', admin));
  category = await call('/kategori', 201, 'POST', { kode: 'UJI', nama: 'Contoh' }, adminToken);
  await call('/kategori', 409, 'POST', { kode: 'uji', nama: 'Lain' }, adminToken);
  await call('/kategori/' + category._id, 403, 'PUT', { kode: 'UJI', nama: 'Ganti' }, token);
  await call('/kategori/' + category._id, 200, 'PUT', { kode: 'UJI', nama: 'Ganti' }, adminToken);
  assert.equal((await call('/kategori/' + category._id, 200)).nama, 'Ganti');
});

test('Tambah menu, validasi harga, dan detail dengan kategori terisi', async () => {
  assert.ok((await call('/kategori', 200)).some(c => c._id === category._id));
  menu = { nama: 'Uji Soto [A]', harga: 10000, alamat: { jalan: 'Jl. Uji', kota: 'Medan' },
    kategoriId: category._id, gambar: 2 };
  await call('/menu', 400, 'POST', { ...menu, harga: -1 }, token);
  await call('/menu', 400, 'POST', { ...menu, alamat: {} }, token);
  item = await call('/menu', 201, 'POST', menu, token);
  assert.equal((await call('/menu/' + item._id, 200)).kategoriId.kode, 'UJI');
});

test('Pencarian literal, filter, pengurutan, halaman, dan proyeksi API UTS', async () => {
  const result = await call('/menu?q=%5BA%5D&kategori=uji&kota=Medan&page=1&limit=1&sort=harga', 200);
  assert.equal(result.total, 1);
  assert.equal(result.data[0]._id, item._id);
  assert.ok((await call('/kota', 200)).includes('Medan'));
  const list = await call('/menu?fields=nama,harga&ids=' + item._id, 200);
  assert.deepEqual(Object.keys(list.data[0]).sort(), ['_id', 'harga', 'nama']);
  await call('/menu?sort=rahasia', 400);
  await call('/menu?fields=kataSandi', 400);
  await call('/menu/invalid', 400);
});

test('Pengguna bisa mengubah alamat, tetapi tidak dapat menghapus', async () => {
  const updated = { ...menu, alamat: { ...menu.alamat, kota: 'Bogor' } };
  await call('/menu/' + item._id, 200, 'PUT', updated, token);
  await call('/menu/' + item._id, 403, 'DELETE', undefined, token);
  assert.equal((await call('/menu/' + item._id, 200)).alamat.kota, 'Bogor');
});

test('Setelah promosi admin penghapusan berhasil dan detail menjadi 404', async () => {
  await call('/kategori/' + category._id, 409, 'DELETE', undefined, adminToken);
  await User.updateOne({ username }, { $set: { role: 'admin' } });
  await call('/menu/' + item._id, 204, 'DELETE', undefined, token);
  await call('/menu/' + item._id, 404);
});

test('Kategori kosong dapat dihapus admin', async () => {
  await call('/kategori/' + category._id, 204, 'DELETE', undefined, adminToken);
  await call('/kategori/' + category._id, 404);
});
