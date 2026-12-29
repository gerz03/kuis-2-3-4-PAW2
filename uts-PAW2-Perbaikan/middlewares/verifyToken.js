const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const { errorHttp } = require('./errorHandler');
const { validId } = require('../validation');

module.exports = async function verifyToken(req, res, next) {
  const token = req.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) throw errorHttp(401, 'Masuk terlebih dahulu.');
  let klaim;
  try {
    klaim = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'saji-uts' });
  } catch (err) {
    throw errorHttp(401, err.name === 'TokenExpiredError' ? 'Sesi kedaluwarsa.' : 'Token tidak valid.');
  }
  if (!validId(klaim.id) || !Number.isFinite(klaim.exp)) throw errorHttp(401, 'Token tidak lengkap.');
  // Baca peran terkini agar perubahan hak akses berlaku tanpa menunggu token berakhir.
  req.user = await User.findById(klaim.id).select('username role');
  if (!req.user) throw errorHttp(401, 'Akun tidak ditemukan.');
  req.exp = klaim.exp;
  next();
};
