// Data contoh opsional khusus database yang belum memiliki menu maupun kategori.
const mongoose = require('mongoose');
const hubungkanDatabase = require('./config/database');
const Menu = require('./models/menuModel');
const Kategori = require('./models/kategoriModel');

async function seed() {
  await hubungkanDatabase();
  const categories = [
    ['MKN', 'Makanan'], ['MNM', 'Minuman'], ['CML', 'Camilan'], ['PNT', 'Pencuci mulut'],
  ];
  await Promise.all(categories.map(([kode, nama]) =>
    Kategori.updateOne({ kode }, { $setOnInsert: { kode, nama } }, { upsert: true })
  ));
  const keys = await Promise.all(categories.map(([kode]) => Kategori.findOne({ kode })));
  if (await Menu.exists({})) {
    console.log('Kategori contoh dipastikan ada; data menu sudah ada sehingga tidak ditambah.');
    return;
  }
  const menu = [
    ['Nasi Goreng Spesial', 25000, 0, 'Palembang', 'Jl. Angkatan 45 No. 12'],
    ['Es Kopi Gula Aren', 18000, 1, 'Jakarta', 'Jl. Cikini Raya No. 8'],
    ['Pempek Kapal Selam', 22000, 2, 'Palembang', 'Jl. Merdeka No. 27'],
    ['Sate Ayam Madura', 28000, 0, 'Surabaya', 'Jl. Tunjungan No. 9'],
    ['Mie Ayam Bakso', 20000, 0, 'Bandung', 'Jl. Riau No. 3'],
    ['Es Cendol', 15000, 3, 'Bandung', 'Jl. Braga No. 16'],
    ['Pisang Goreng Keju', 16000, 2, 'Palembang', 'Jl. Rajawali No. 15'],
    ['Ayam Geprek', 23000, 0, 'Yogyakarta', 'Jl. Kaliurang No. 6'],
    ['Es Lemon Tea', 12000, 1, 'Jakarta', 'Jl. Sabang No. 17'],
  ];
  await Menu.insertMany(menu.map(([nama, harga, cat, kota, jalan], gambar) => ({
    nama, harga, kategoriId: keys[cat]._id, alamat: { jalan, kota }, gambar,
    createdAt: new Date(Date.now() - (gambar + 1) * 60000),
  })));
  console.log('Berhasil memastikan 4 kategori dan menambahkan 9 menu contoh.');
}
seed().catch(err => { console.error(err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
