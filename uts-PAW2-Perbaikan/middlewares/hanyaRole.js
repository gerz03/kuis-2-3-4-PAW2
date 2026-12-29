const { errorHttp } = require('./errorHandler');

module.exports = function hanyaRole(...diizinkan) {
  return (req, res, next) => {
    if (!diizinkan.includes(req.user?.role)) throw errorHttp(403, 'Peran Anda tidak memiliki akses ini.');
    next();
  };
};
