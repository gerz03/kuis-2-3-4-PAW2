const router = require('express').Router();
const kategori = require('../controllers/kategoriController');
const verifyToken = require('../middlewares/verifyToken');
const hanyaRole = require('../middlewares/hanyaRole');

router.get('/', kategori.getAll);
router.get('/:id', kategori.getById);
router.post('/', verifyToken, hanyaRole('admin'), kategori.create);
router.put('/:id', verifyToken, hanyaRole('admin'), kategori.update);
router.delete('/:id', verifyToken, hanyaRole('admin'), kategori.remove);
module.exports = router;
