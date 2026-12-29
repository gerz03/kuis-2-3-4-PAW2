import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateAccount, validateCategory, validateMenu } from '../shared/validation.js';
import { keForm, keBody } from '../src/menuData.js';

test('Daftar memeriksa username, kata sandi, dan konfirmasi', () => {
  const data = { username: 'saji', password: 'Saji1234', confirm: 'Saji1234' };
  assert.deepEqual(validateAccount(data, true), {});
  assert.ok(validateAccount({ ...data, username: 'a' }, true).username);
  assert.ok(validateAccount({ ...data, password: '123' }, true).password);
  assert.ok(validateAccount({ ...data, confirm: 'x' }, true).confirm);
});
test('Form mempertahankan alamat dan mengambil id kategori yang dipopulasi', () => {
  const id = '0123456789abcdef01234567';
  const form = keForm({ nama: 'Soto', harga: 12000, kategoriId: { _id: id },
    alamat: { jalan: 'Jl. Satu', kota: 'Medan' } });
  form.alamat.kota = ' Palembang ';
  assert.deepEqual(validateMenu(form), {});
  assert.deepEqual(keBody(form), { nama: 'Soto', harga: 12000, kategoriId: id,
    alamat: { jalan: 'Jl. Satu', kota: 'Palembang' }, gambar: null });
});
test('Harga dan kolom bersarang menampilkan error terpisah', () => {
  const errors = validateMenu({ ...keForm(), harga: '1.2' });
  assert.ok(errors.harga && errors['alamat.jalan'] && errors['alamat.kota'] && errors.kategoriId);
  assert.ok(validateCategory({ kode: 'A B', nama: 'Makan' }).kode);
});
