# API UTS · Menu dan Kategori

Adaptasi [gerz03/uts-PAW2-Perbaikan](https://github.com/gerz03/uts-PAW2-Perbaikan) dengan Express, MongoDB, Mongoose, bcrypt dan JWT. Jalankan `npm ci` lalu `npm run setup`. Sesuaikan DB_URI di `.env`, simpan lalu jalankan `npm run dev`. Gunakan [panduan utama](../README.md) untuk menyiapkan frontend.

## Matriks hak akses

| Aksi | Publik | user | admin |
| --- | :---: | :---: | :---: |
| GET /health, /menu, /menu/:id, /kota, /kategori, /kategori/:id | Ya | Ya | Ya |
| POST /auth/register dan /auth/login | Ya | Ya | Ya |
| GET /auth/me | — | Ya | Ya |
| POST /menu dan PUT /menu/:id | — | Ya | Ya |
| DELETE /menu/:id | — | — | Ya |
| POST /kategori, PUT /kategori/:id dan DELETE /kategori/:id | — | — | Ya |

## Menguji lewat Postman

1. POST `http://127.0.0.1:3000/auth/register` dengan Body → raw → JSON. Pakai dua properti `username` dan `password`. Username 3–40 karakter. Kata sandi minimal 8 karakter, ada huruf dan angka, maksimum 72 byte. Akun baru selalu berperan user.
2. POST `/auth/login` dengan data yang sama untuk memperoleh `token`. Di tab Authorization pilih Bearer Token lalu masukkan hanya isi token. GET `/auth/me` mengembalikan id, username, role dan berlakuSampai.
3. Dari terminal backend, jalankan `npm run buat-admin -- gerrard` memakai username yang telah didaftarkan. Masuk kembali untuk mendapatkan JWT baru. API memeriksa peran terbaru di MongoDB pada rute privat.
4. Bila perlu POST `/kategori` sebagai admin dengan JSON `{"kode":"MKN","nama":"Makanan"}`. GET `/kategori` untuk memperoleh _id.
5. POST `/menu` sebagai user atau admin memakai contoh di bawah. Ganti kategoriId dengan ObjectId asli.

```json
{
  "nama": "Soto Uji",
  "harga": 18000,
  "kategoriId": "0123456789abcdef01234567",
  "alamat": { "jalan": "Jl. Merdeka 8", "kota": "Palembang" },
  "gambar": null
}
```

GET `/menu?kategori=MKN&kota=Palembang&sort=harga&page=1&limit=5` mengembalikan data, page, limit, total dan totalPages. Filter kategori memakai kode. PUT memakai format data lengkap seperti POST. DELETE mengembalikan 204 jika berhasil. Kategori yang digunakan menu dilindungi dengan status 409.

## Penyimpanan

Koleksi `menus` dan `kategoris` mengikuti nama Mongoose dari UTS. Koleksi `users` menyimpan akun. Jangan mengunggah `.env` atau data akses. Skrip contoh `npm run seed` hanya bekerja jika koleksi menu dan kategori masih kosong. Untuk uji otomatis gunakan `npm test` dengan server MongoDB lokal di port 27017.

[Lihat kontrak endpoint di GitBook](https://rachmat-nur.gitbook.io/express/react/lampiran/endpoint).
