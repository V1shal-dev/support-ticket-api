// Joi rules for every request. Joi also trims, lowercases and strips unknown fields.
const Joi = require('joi');
const { TICKET_STATUS } = require('../utils/constants');

const register = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
  email: Joi.string().trim().lowercase().email().max(254).required(),
  // bcrypt only reads the first 72 bytes, so we cap the length at 72
  password: Joi.string().min(8).max(72).required(),
});

const login = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().required(),
});

const createTicket = Joi.object({
  title: Joi.string().trim().min(3).max(100).required(),
  description: Joi.string().trim().min(10).max(2000).required(),
});

const listTickets = Joi.object({
  status: Joi.string().valid(...TICKET_STATUS),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
});

const ticketIdParam = Joi.object({
  id: Joi.number().integer().positive().required(),
});

const updateStatus = Joi.object({
  status: Joi.string().valid(...TICKET_STATUS).required(),
});

module.exports = { register, login, createTicket, listTickets, ticketIdParam, updateStatus };
