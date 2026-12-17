const Ticket = require('../models/ticket.model');
const AppError = require('../utils/AppError');
const { ALLOWED_TRANSITIONS } = require('../utils/constants');

// POST /tickets - owner is always the logged-in user, status always starts OPEN
const createTicket = (req, res) => {
  const { title, description } = req.body;
  const ticket = Ticket.create({ userId: req.user.id, title, description });
  res.status(201).json({ success: true, data: { ticket } });
};

// GET /tickets?status=OPEN&page=1&limit=10 - users see own tickets, admins see all
const listTickets = (req, res) => {
  const { status, page, limit } = req.query;
  const isAdmin = req.user.role === 'admin';

  const { items, total } = Ticket.list({
    userId: isAdmin ? null : req.user.id,
    status,
    limit,
    offset: (page - 1) * limit,
  });

  res.json({
    success: true,
    data: items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
};

// GET /tickets/:id - owner or admin only
const getTicket = (req, res) => {
  const ticket = Ticket.findById(req.params.id);
  if (!ticket) throw new AppError(404, 'TICKET_NOT_FOUND', 'Ticket not found');

  const canView = req.user.role === 'admin' || ticket.userId === req.user.id;
  if (!canView) throw new AppError(403, 'FORBIDDEN', 'You cannot access this ticket');

  res.json({ success: true, data: { ticket } });
};

// PATCH /tickets/:id/status - admin only (checked in the route), enforces the lifecycle
const updateTicketStatus = (req, res) => {
  const ticket = Ticket.findById(req.params.id);
  if (!ticket) throw new AppError(404, 'TICKET_NOT_FOUND', 'Ticket not found');

  const { status: newStatus } = req.body;
  if (!ALLOWED_TRANSITIONS[ticket.status].includes(newStatus)) {
    throw new AppError(
      422,
      'INVALID_STATUS_TRANSITION',
      `Cannot change status from ${ticket.status} to ${newStatus}`
    );
  }

  const updated = Ticket.updateStatus(ticket.id, newStatus);
  res.json({ success: true, data: { ticket: updated } });
};

module.exports = { createTicket, listTickets, getTicket, updateTicketStatus };
