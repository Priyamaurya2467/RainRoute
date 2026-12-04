
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';

import authRoutes from './routes/auth.routes.js';
import appRoutes from './routes/app.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { errorHandler } from './middleware/error.js';

const app = express();

app.set('trust proxy', 1);

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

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

// HEALTH CHECK - No database required
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'RainRoute backend is running'
  });
});

// ROUTES
app.use('/api/auth', authRoutes);
app.use('/api', appRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`RainRoute API running on port ${PORT}`);
});
