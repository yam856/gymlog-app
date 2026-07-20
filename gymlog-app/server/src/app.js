const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/authRoutes');
const workoutRoutes = require('./routes/workoutRoutes');
const exerciseRoutes = require('./routes/exerciseRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const errorHandler = require('./middleware/errorHandler');
const notFoundHandler = require('./middleware/notFoundHandler');

/**
 * Builds and configures the Express application. Exported as a factory
 * (rather than started directly) so tests can import `app` and drive it
 * with supertest without binding to a real network port.
 */
function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
      credentials: true,
    })
  );
  app.use(express.json());

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/workouts', workoutRoutes);
  app.use('/api/exercises', exerciseRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  // 404 handler for unmatched routes.
  app.use(notFoundHandler);

  // Centralized error handler — must be registered last.
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
