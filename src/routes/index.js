// Combines all routers under the versioned base path /api/v1
const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/', require('./user.routes'));
router.use('/tickets', require('./ticket.routes'));

module.exports = router;
