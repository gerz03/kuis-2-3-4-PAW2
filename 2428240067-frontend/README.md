# 2428240067-frontend · Saji

Satu aplikasi React + Vite untuk Kuis 2, Kuis 3, dan Tugas 4. Pastikan [API UTS versi JWT](../uts-PAW2-Perbaikan/README.md) aktif di port 3000. Dari folder ini, jalankan di Command Prompt:

```bat
npm ci
copy .env.example .env
npm run dev
```

Buka [localhost:5173](http://localhost:5173). Panduan lengkap untuk MongoDB, login dan admin ada di [README utama](../README.md).

- `VITE_API_URL=/api` adalah awalan permintaan Axios di browser.
- `API_TARGET=http://127.0.0.1:3000` merupakan tujuan proxy Vite.
- Jangan taruh DB_URI, kata sandi, atau JWT_SECRET di frontend.
- `npm test` menjalankan pengujian validasi dan transformasi data formulir.
- `npm run build` menghasilkan folder `dist`. `npm run preview` menampilkan hasilnya pada port 4173 dengan proxy ke API.

Foto dan ilustrasi menu dibuat untuk aplikasi ini, dimuat dari direktori public. Font Plus Jakarta Sans dan Fraunces serta ikon Lucide dimuat dari dependensi lokal.
