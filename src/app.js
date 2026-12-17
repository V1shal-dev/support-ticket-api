// Builds the Express app (kept separate from server.js so tests can import it).
const express = require('express');
const helmet = require('helmet');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(helmet()); // adds safe HTTP security headers
app.use(express.json({ limit: '10kb' })); // parse JSON bodies, reject huge ones

app.get('/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));
app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
