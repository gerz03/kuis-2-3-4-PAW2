// Validasi formulir. Aturan ini juga diperiksa di backend sebelum menyimpan.
const normalizeUsername = value => clean(value).toLowerCase();
const validId = value => typeof value === 'string' && /^[a-f0-9]{24}$/.test(value);
const clean = value => typeof value === 'string' ? value.trim() : '';

function validateAccount(data, register = false, checkConfirmation = true) {
  const errors = {};
  const username = normalizeUsername(data.username);
  const password = typeof data.password === 'string' ? data.password : '';
  if (!/^[a-z0-9_.-]{3,40}$/.test(username))
    errors.username = 'Isi 3–40 karakter. Gunakan huruf, angka, titik, garis bawah, atau tanda hubung.';
  if (!password.trim()) errors.password = 'Kata sandi wajib diisi.';
  else if (new TextEncoder().encode(password).length > 72)
    errors.password = 'Kata sandi terlalu panjang (maksimal 72 byte).';
  else if (register && (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)))
    errors.password = 'Gunakan minimal 8 karakter dengan huruf dan angka.';
  if (register && checkConfirmation && (!data.confirm || password !== data.confirm))
    errors.confirm = 'Konfirmasi harus sama dengan kata sandi.';
  return errors;
}

function validateMenu(data) {
  const errors = {};
  const harga = data.harga;
  if (clean(data.nama).length < 2 || clean(data.nama).length > 80)
    errors.nama = 'Isi nama menu antara 2 dan 80 karakter.';
  if (!['string', 'number'].includes(typeof harga) || !/^\d+$/.test(String(harga))
      || Number(harga) < 1 || Number(harga) > 999999999)
    errors.harga = 'Masukkan harga bulat antara Rp1 dan Rp999.999.999.';
  if (!validId(data.kategoriId)) errors.kategoriId = 'Pilih kategori menu.';
  if (clean(data.alamat?.jalan).length < 3 || clean(data.alamat?.jalan).length > 150)
    errors['alamat.jalan'] = 'Isi alamat jalan antara 3 dan 150 karakter.';
  if (clean(data.alamat?.kota).length < 2 || clean(data.alamat?.kota).length > 60)
    errors['alamat.kota'] = 'Isi nama kota antara 2 dan 60 karakter.';
  if (data.gambar != null && (!Number.isInteger(data.gambar) || data.gambar < 0 || data.gambar > 8))
    errors.gambar = 'Pilih gambar yang tersedia.';
  return errors;
}

function validateCategory(data) {
  const errors = {};
  if (!/^[A-Za-z0-9_-]{1,12}$/.test(clean(data.kode)))
    errors.kode = 'Kode harus berisi 1–12 huruf, angka, garis bawah, atau tanda hubung.';
  if (clean(data.nama).length < 2 || clean(data.nama).length > 40)
    errors.nama = 'Isi nama kategori antara 2 dan 40 karakter.';
  return errors;
}

module.exports = { clean, validId, normalizeUsername, validateAccount, validateMenu, validateCategory };
