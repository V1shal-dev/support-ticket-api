const router = require('express').Router();
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const validate = require('../middlewares/validate');
const schemas = require('../validators/schemas');
const ctrl = require('../controllers/ticket.controller');

router.use(auth); // every ticket route needs a valid token

router.post('/', validate(schemas.createTicket), ctrl.createTicket);
router.get('/', validate(schemas.listTickets, 'query'), ctrl.listTickets);
router.get('/:id', validate(schemas.ticketIdParam, 'params'), ctrl.getTicket);
router.patch(
  '/:id/status',
  requireRole('admin'), // role check runs before anything else
  validate(schemas.ticketIdParam, 'params'),
  validate(schemas.updateStatus),
  ctrl.updateTicketStatus
);

module.exports = router;
