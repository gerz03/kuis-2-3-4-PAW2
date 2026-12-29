# Saji · PAW 2 · 2428240067

Satu frontend React untuk Kuis 2, Kuis 3, dan Tugas 4. Folder `uts-PAW2-Perbaikan` berisi salinan API UTS yang disesuaikan untuk JWT. Data menu dan kategori tetap menggunakan model Mongoose UTS. Tidak ada kunci atau salinan database pribadi di paket ini.

## Mulai di Windows dan VS Code

Gunakan Node.js 24, npm, serta MongoDB Community Server lokal yang aktif atau MongoDB Atlas. Jika sudah ada database UTS, cari baris `DB_URI` di `.env` backend lama. Simpan proyek revisi di lokasi terpisah. Hentikan proses server lama dengan Ctrl+C. Biarkan layanan MongoDB tetap berjalan.

Buka **File → Open Folder** dan pilih `2428240067-PAW2`. Buka dua terminal **Command Prompt** dengan direktori awal folder tersebut. Bila perlu, pilih Command Prompt dari menu panah di samping tombol + pada panel Terminal.

### Terminal 1 · Backend

```bat
cd uts-PAW2-Perbaikan
npm ci
npm run setup
```

Buka file `uts-PAW2-Perbaikan/.env` yang baru dibuat. Isi **hanya baris DB_URI** dengan alamat yang dipakai UTS Anda. Jika nama database lama adalah `paw2` pada MongoDB lokal, gunakan nilai bawaan berikut.

```dotenv
DB_URI=mongodb://127.0.0.1:27017/paw2
```

Jangan menyalin seluruh isi `.env` lama karena kunci JWT baru dibuat otomatis oleh `npm run setup`. Simpan dengan **Ctrl+S**. Pada terminal 1 jalankan:

```bat
npm run dev
```

Cek nama database pada terminal. Buka [status API](http://127.0.0.1:3000/health), [menu](http://127.0.0.1:3000/menu), dan [kategori](http://127.0.0.1:3000/kategori). Jika `total` bernilai nol padahal dulu ada data, cek nama database dahulu. Pastikan hal yang sama juga terlihat di Compass.

**Jika memakai Atlas**, ambil alamat dari **Connect → Drivers**. Isi nama database setelah host sebelum tanda tanya. Gunakan akun database yang memiliki hak baca dan tulis pada database tersebut, izinkan IP perangkat di Network Access dan enkode karakter khusus di kredensial. Simpan URI hanya di backend.

### Terminal 2 · Frontend

```bat
cd 2428240067-frontend
npm ci
copy .env.example .env
npm run dev
```

Buka [Saji di localhost:5173](http://localhost:5173) dan [hasil proxy](http://localhost:5173/api/menu). Isi data dan totalnya harus cocok dengan [API langsung](http://127.0.0.1:3000/menu). Satu panggilan `api.get('/menu')` dari React diberi awalan `/api` oleh Axios. Proxy di Vite meneruskannya sebagai `GET /menu` ke Express. Mongoose kemudian membaca koleksi `menus` dan mengisi relasi `kategoriId` dari `kategoris`.

### Terminal 3 · Admin dan data contoh

Pilih **Daftar** untuk membuat akun dengan username, kata sandi dan konfirmasi. Gunakan minimal 8 karakter dengan angka dan huruf. Setelah mendaftar Anda akan masuk otomatis sebagai `user`. Untuk menjadikan satu akun admin, buka terminal baru dari folder utama, ganti `gerrard` dengan username yang telah dibuat dan jalankan:

```bat
cd uts-PAW2-Perbaikan
npm run buat-admin -- gerrard
```

Keluar dan masuk kembali. Pilih **Kelola Menu → Kelola kategori** untuk menambah kategori. Gunakan **Tambah menu** untuk membuat menu pertama. Kategori yang masih dirujuk menu tidak dapat dihapus.

Bila memang menggunakan database kosong, `npm run seed` dari folder backend dapat menambah 4 kategori dan 9 menu ilustrasi. Skrip ini tidak berjalan otomatis. Jika salah satu koleksi menu atau kategori berisi data, skrip akan berhenti tanpa menulis apa pun.

## Memeriksa hasil di MongoDB Compass

1. Hubungkan Compass ke server yang sama dengan DB_URI, lalu buka database yang namanya tercetak di terminal.
2. Buka koleksi `menus`. Di React, buat satu menu uji, misalnya **Soto Uji**.
3. Muat ulang isi koleksi dan cari dengan filter `{ "nama": "Soto Uji" }`. Pastikan `harga` berupa angka, `kategoriId` berupa ObjectId dan `alamat` memuat `jalan` serta `kota`.
4. Edit kota dari React dan muat ulang Compass. Bandingkan `_id` dan nama jalan. Hapus hanya menu uji melalui akun admin.
5. Di DevTools → Network periksa POST, PUT, DELETE dan statusnya. Tutupi nilai token sebelum mengambil tangkapan layar.

## Peta kode

| Bagian | File yang dipelajari |
| --- | --- |
| Vite, env, proxy dan routing | `2428240067-frontend/vite.config.js`, `src/main.jsx`, `src/App.jsx`, `src/components/Layout.jsx` |
| Data, filter URL dan pagination | `src/useApi.js`, `src/hooks/useMenus.js`, `src/components/Pagination.jsx` |
| Validasi dan state bersarang | `src/pages/AuthForm.jsx`, `src/pages/MenuForm.jsx`, `src/menuData.js`, `shared/validation.js` |
| Axios, token JWT, profil dan peran | `src/api.js`, `src/auth.jsx`, `src/pages/Manage.jsx` |
| Backend Express | `uts-PAW2-Perbaikan/app.js`, `config/database.js`, `routes/`, `controllers/`, `models/`, `middlewares/` |

Pola mengikuti materi React dan JWT GitBook. Entitas utama contoh disesuaikan menjadi menu dan relasi pendukungnya menjadi kategori. Pembungkus HTTP menggunakan Axios sesuai Tugas 4. Form tambah dan edit menu tetap memiliki URL sendiri, sementara form kategori dan konfirmasi hapus memakai dialog.

## Perbedaan dari versi sebelumnya

- Untuk paket ini backend memakai **MongoDB**. Tidak ada mode SQLite, perantara API key, atau akun contoh. Data pada SQLite dan akun email versi lama tidak dimigrasikan. Menu UTS lama tanpa gambar tetap bisa dibaca dan diedit.
- JWT tersimpan di `localStorage` dan dilampirkan lewat header Authorization. Saat aplikasi dibuka kembali, identitas dan peran diverifikasi lewat `GET /auth/me`. Sesi berakhir setelah 1 jam secara bawaan. Saat menggunakan komputer bersama, pilih **Keluar** setelah selesai.
- Setiap operasi tulis di aplikasi ini memengaruhi database yang aktif. Untuk latihan gunakan database terpisah bila data utama harus tetap utuh.
- Gunakan backend dari ZIP ini dengan DB_URI lama. Menjalankan kode GitHub lama apa adanya hanya menyediakan API dengan API key tanpa endpoint login.

## Saat menjalankan lagi

Buka dua terminal. Pada masing-masing folder cukup jalankan `npm run dev`. Setelah pemasangan awal, **Terminal → Run Task** juga menyediakan dua tugas bernama **Saji - API UTS** dan **Saji - Frontend React**. Ctrl+C menghentikan proses di terminal aktif.

## Pengujian dan solusi masalah

| Gejala | Tindakan |
| --- | --- |
| npm tidak menemukan package.json | Masuk ke subfolder backend atau frontend sesuai perintah. |
| npm.ps1 diblokir | Gunakan terminal Command Prompt atau ganti npm dengan npm.cmd. |
| MongoDB tidak terhubung | Periksa layanan MongoDB di services.msc, nilai DB_URI, atau izin Atlas. |
| Port 3000 dipakai | Hentikan backend lama. Jika perlu ubah PORT API dan sesuaikan API_TARGET frontend ke port yang sama. Mulai ulang keduanya. |
| /auth/login merespons 404 atau muncul pesan API key | Pastikan proses di port 3000 memakai folder backend revisi. Periksa /health. |
| Katalog kosong | Cek DB_URI dan /menu. Pastikan database berisi koleksi menus dan kategoris. |
| 401 atau 403 | 401 berarti sesi belum ada atau tidak valid. 403 berarti akun tidak memiliki peran yang diperlukan. |
| 409 | Username atau kode sudah digunakan, atau kategori masih terhubung dengan menu. |

Jalankan `npm test` di masing-masing folder. Pengujian backend memerlukan MongoDB lokal di 127.0.0.1:27017. Skrip membuat database sementara dengan nama acak khusus pengujian dan menghapus database sementara itu setelah selesai. Pengujian tidak memakai DB_URI Anda. Untuk menguji build frontend, jalankan `npm run build` lalu `npm run preview` saat backend aktif dan buka [localhost:4173](http://localhost:4173).

## Referensi

- [Repo UTS pada revisi yang menjadi dasar](https://github.com/gerz03/uts-PAW2-Perbaikan/tree/281393a597a641319fa96a0d96b226b28313963c)
- [Persiapan React](https://rachmat-nur.gitbook.io/express/react/persiapan) · [Routing dan pengambilan data](https://rachmat-nur.gitbook.io/express/react/pertemuan-2) · [JWT](https://rachmat-nur.gitbook.io/express/react/pertemuan-4) · [Form dan CRUD](https://rachmat-nur.gitbook.io/express/react/pertemuan-5) · [Endpoint](https://rachmat-nur.gitbook.io/express/react/lampiran/endpoint)
- [JWT untuk proyek mandiri](https://rachmat-nur.gitbook.io/express/autentikasi-stateless-dengan-jwt-and-keamanan-api/06-tugas/01-tugas-project-mandiri)
- [MongoDB Windows](https://www.mongodb.com/docs/manual/administration/install-community-windows/) · [MongoDB Atlas](https://www.mongodb.com/docs/atlas/connect-to-cluster/)
