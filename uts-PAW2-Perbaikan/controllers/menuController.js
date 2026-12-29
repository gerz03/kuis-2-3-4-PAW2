const Menu = require('../models/menuModel');
const Kategori = require('../models/kategoriModel');
const { errorHttp, check } = require('../middlewares/errorHandler');
const { clean, validId, validateMenu } = require('../validation');

const sortFields = ['nama', 'harga', 'createdAt'];
const projection = [...sortFields, 'kategoriId', 'alamat', 'gambar'];

function angkaAman(nilai, bawaan, maks) {
  const n = parseInt(nilai, 10);
  return Number.isNaN(n) ? bawaan : Math.min(Math.max(n, 1), maks);
}

exports.getAll = async (req, res) => {
  const query = req.query;
  const page = angkaAman(query.page, 1, 1000000);
  const limit = angkaAman(query.limit, 10, 50);
  const value = clean(query.sort) || '-createdAt';
  const sort = { key: value.replace(/^-/, ''), dir: value.startsWith('-') ? -1 : 1 };
  if (!sortFields.includes(sort.key)) throw errorHttp(400, 'Pengurutan tidak valid.');
  const fields = clean(query.fields) ? query.fields.split(',').map(clean) : [];
  if (!fields.every(f => projection.includes(f))) throw errorHttp(400, 'Kolom tidak valid.');
  const ids = clean(query.ids) ? query.ids.split(',') : null;
  if (ids && (ids.length > 100 || !ids.every(validId))) throw errorHttp(400, 'Daftar ID tidak valid.');

  const kota = clean(query.kota);
  const kategori = clean(query.kategori).toUpperCase();
  const q = clean(query.q).slice(0, 80);
  const filter = {};
  if (kota) filter['alamat.kota'] = kota;
  if (kategori) {
    const cat = await Kategori.findOne({ kode: kategori });
    filter.kategoriId = cat ? cat._id : { $in: [] };
  }
  if (ids) filter._id = { $in: ids };
  if (q) filter.nama = { $regex: escapeRegex(q), $options: 'i' };

  const hasil = Menu.find(filter).select(fields.join(' '))
    .sort({ [sort.key]: sort.dir, _id: 1 }).skip((page - 1) * limit).limit(limit);
  if (!fields.length || fields.includes('kategoriId')) hasil.populate('kategoriId', 'nama kode');
  const [data, total] = await Promise.all([hasil.lean(), Menu.countDocuments(filter)]);
  res.json({ data, page, limit, total, totalPages: Math.ceil(total / limit) });
};

function id(req) {
  if (!validId(req.params.id)) throw errorHttp(400, 'ID menu tidak valid.');
  return req.params.id;
}

function found(data) {
  if (!data) throw errorHttp(404, 'Menu tidak ditemukan.');
  return data;
}

async function input(req) {
  const data = req.body ?? {};
  check(validateMenu(data));
  if (!await Kategori.exists({ _id: data.kategoriId }))
    throw errorHttp(400, 'Kategori tidak ditemukan. Pilih kategori lain.');
  return {
    nama: clean(data.nama), harga: Number(data.harga), kategoriId: data.kategoriId,
    alamat: { jalan: clean(data.alamat.jalan), kota: clean(data.alamat.kota) },
    gambar: data.gambar ?? null,
  };
}


exports.getCities = async (req, res) => {
  const cities = await Menu.distinct('alamat.kota');
  res.json(cities.filter(Boolean).sort());
};

exports.getById = async (req, res) => {
  const menu = await Menu.findById(id(req)).populate('kategoriId', 'kode nama');
  res.json(found(menu));
};
exports.create = async (req, res) => res.status(201).json(await Menu.create(await input(req)));
exports.update = async (req, res) => {
  const menu = await Menu.findByIdAndUpdate(id(req), { $set: await input(req) }, {
    returnDocument: 'after', runValidators: true,
  });
  res.json(found(menu));
};
exports.remove = async (req, res) => {
  found(await Menu.findByIdAndDelete(id(req)));
  res.status(204).end();
};

function escapeRegex(text) {
  return text.replace(/[.*+?^${}|[\]\\]/g, '\\$&');
}
