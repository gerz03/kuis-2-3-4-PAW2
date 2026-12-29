const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const { errorHttp, check } = require('../middlewares/errorHandler');
const { validateAccount, normalizeUsername } = require('../validation');

function profil(user) {
  return { id: user._id, username: user.username, role: user.role };
}

exports.register = async (req, res) => {
  check(validateAccount(req.body, true, false));
  const username = normalizeUsername(req.body.username);
  const password = await bcrypt.hash(req.body.password, 12);
  // Model menetapkan role user. Nilai role dari klien tidak dipakai.
  const baru = await User.create({ username, password });
  res.status(201).json(profil(baru));
};

exports.login = async (req, res) => {
  check(validateAccount(req.body));
  const username = normalizeUsername(req.body.username);
  const user = await User.findOne({ username }).select('+password');
  if (!user || !await bcrypt.compare(req.body.password, user.password)) {
    throw errorHttp(401, 'Username atau kata sandi salah.');
  }
  const token = jwt.sign(profil(user), process.env.JWT_SECRET, {
    algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRES_IN || '1h', issuer: 'saji-uts',
  });
  res.set('Cache-Control', 'no-store').json({ token });
};

exports.me = (req, res) => {
  res.set('Cache-Control', 'no-store').json({
    ...profil(req.user), berlakuSampai: new Date(req.exp * 1000),
  });
};
