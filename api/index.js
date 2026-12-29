const app = require('../uts-PAW2-Perbaikan/app');

// Permintaan serentak pada satu instance menunggu koneksi yang sama.
let ready;

module.exports = async (req, res) => {
  try {
    ready ??= app.initialize().catch(error => {
      ready = undefined;
      throw error;
    });
    await ready;
  } catch (error) {
    console.error('Inisialisasi API gagal', error.name, error.code || '');
    return res.status(503).json({ message: 'API belum siap. Coba lagi sebentar.' });
  }

  // Samakan jalur dengan proxy /api pada Vite lokal.
  req.url = req.url.replace(/^\/api(?=\/|\?|$)/, '') || '/';
  return app(req, res);
};
