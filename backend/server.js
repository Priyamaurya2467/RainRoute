
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';

import { pool } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import appRoutes from './routes/app.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { errorHandler } from './middleware/error.js';

const app = express();

// Render proxy configuration
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

app.use(cors({
  origin: process.env.CLIENT_URL || true
}));

app.use(express.json());
app.use(morgan('dev'));

app.use('/uploads', express.static(path.resolve('uploads')));

app.use('/api', rateLimit({
  windowMs: 900000,
  limit: 300
}));

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api', appRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

app.listen(process.env.PORT || 5000, '0.0.0.0', () => {
  console.log(`API listening on ${process.env.PORT || 5000}`);
});
