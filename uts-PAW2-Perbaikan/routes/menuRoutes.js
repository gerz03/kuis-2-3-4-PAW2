const router = require('express').Router();
const menu = require('../controllers/menuController');
const verifyToken = require('../middlewares/verifyToken');
const hanyaRole = require('../middlewares/hanyaRole');

router.get('/', menu.getAll);
router.get('/:id', menu.getById);
router.post('/', verifyToken, hanyaRole('user', 'admin'), menu.create);
router.put('/:id', verifyToken, hanyaRole('user', 'admin'), menu.update);
router.delete('/:id', verifyToken, hanyaRole('admin'), menu.remove);
module.exports = router;
