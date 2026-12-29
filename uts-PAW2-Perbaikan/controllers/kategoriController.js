const Menu = require('../models/menuModel');
const Kategori = require('../models/kategoriModel');
const { errorHttp, check } = require('../middlewares/errorHandler');
const { clean, validId, validateCategory } = require('../validation');

function input(data) {
  check(validateCategory(data));
  return { kode: clean(data.kode).toUpperCase(), nama: clean(data.nama) };
}

async function cari(id) {
  if (!validId(id)) throw errorHttp(400, 'ID kategori tidak valid.');
  const kategori = await Kategori.findById(id);
  if (!kategori) throw errorHttp(404, 'Kategori tidak ditemukan.');
  return kategori;
}

exports.getAll = async (req, res) => res.json(await Kategori.find().sort({ _id: 1 }));
exports.getById = async (req, res) => res.json(await cari(req.params.id));
exports.create = async (req, res) => res.status(201).json(await Kategori.create(input(req.body)));
exports.update = async (req, res) => {
  const kategori = await cari(req.params.id);
  kategori.set(input(req.body));
  res.json(await kategori.save());
};
exports.remove = async (req, res) => {
  const kategori = await cari(req.params.id);
  if (await Menu.exists({ kategoriId: kategori._id }))
    throw errorHttp(409, 'Kategori masih digunakan. Pindahkan menu ke kategori lain dahulu.');
  await kategori.deleteOne();
  res.status(204).end();
};
