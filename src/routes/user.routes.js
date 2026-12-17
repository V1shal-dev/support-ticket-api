const router = require('express').Router();
const auth = require('../middlewares/auth');
const { getMe } = require('../controllers/user.controller');

router.get('/me', auth, getMe);

module.exports = router;
