import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import path from 'path';

import authRoutes from './routes/auth.routes.js';
import pageRoutes from './routes/page.routes.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();

// Security Middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Compression
app.use(compression());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Rate limiting for all API routes
app.use('/api', apiLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/pages', pageRoutes);

// Serve static files for uploads (avatars) with CORS
app.use('/uploads', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', process.env.CLIENT_URL || 'http://localhost:5173');
  res.header('Access-Control-Allow-Methods', 'GET');
  next();
}, express.static(path.join(process.cwd(), 'uploads')));

// Placeholder routes for future panel functionality
// Admin routes
app.use('/api/admin', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Admin panel',
  });
});

// Employee routes
app.use('/api/employee', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Employee panel',
  });
});

// Client routes
app.use('/api/client', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Client panel',
  });
});

// Handle 404
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;