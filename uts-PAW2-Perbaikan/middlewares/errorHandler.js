function errorHttp(status, message, errors) {
  return Object.assign(new Error(message), { status, errors });
}
function check(errors) {
  if (Object.keys(errors).length) throw errorHttp(400, 'Periksa isian formulir.', errors);
}
function notFoundHandler(req, res) {
  res.status(404).json({ message: 'Rute tidak ditemukan.' });
}

function errorHandler(err, req, res, next) {
  if (err.code === 11000) {
    const message = err.keyPattern?.username ? 'Username sudah digunakan.' : 'Kode kategori sudah digunakan.';
    return res.status(409).json({ message });
  }
  if (err.name === 'ValidationError')
    return res.status(400).json({ message: 'Data tidak valid.', detail: Object.values(err.errors).map(e => e.message) });
  if (err.name === 'CastError') return res.status(400).json({ message: 'ID tidak valid.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Format JSON tidak valid.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Data terlalu besar.' });
  if (err.status >= 400 && err.status < 500)
    return res.status(err.status).json({ message: err.message, errors: err.errors,
      detail: err.errors ? Object.values(err.errors) : undefined });
  console.error('Kesalahan server', err.name, err.code || '');
  res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
}
module.exports = { errorHttp, check, errorHandler, notFoundHandler };
