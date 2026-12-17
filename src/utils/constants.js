// Ticket status lifecycle: OPEN -> IN_PROGRESS -> RESOLVED
const TICKET_STATUS = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];

// For each status, which next statuses are allowed
const ALLOWED_TRANSITIONS = {
  OPEN: ['IN_PROGRESS'],
  IN_PROGRESS: ['RESOLVED'],
  RESOLVED: [],
};

module.exports = { TICKET_STATUS, ALLOWED_TRANSITIONS };
