const express = require('express');
const cors = require('cors');
const apiRouter = require('./routes/api');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// Enable Cross-Origin Resource Sharing (CORS) for frontend integration
app.use(cors());

// Parse incoming request JSON bodies
app.use(express.json());

// Root info route
app.get('/', (req, res) => {
  res.json({
    message: 'VoxAgent AI Backend API Service 🎙️',
    status: 'online',
    frontendUrl: 'http://localhost:3000',
    apiUrl: 'http://localhost:5000/api'
  });
});

// Main application API Router prefix
app.use('/api', apiRouter);

// 404 handler for unmatched routes
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Centralized error handler middleware
app.use(errorHandler);

module.exports = app;
