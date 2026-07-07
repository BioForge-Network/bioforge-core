import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import healthRouter from './routes/health';
import modelsRouter from './routes/models';
import patientsRouter from './routes/patients';
import royaltiesRouter from './routes/royalties';
import federatedRouter from './routes/federated';

const app = express();

// ─── Security & Middleware ────────────────────────────────────────────────────

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000' }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// ─── Routes ──────────────────────────────────────────────────────────────────

app.use('/health', healthRouter);
app.use('/api/models', modelsRouter);
app.use('/api/patients', patientsRouter);
app.use('/api/royalties', royaltiesRouter);
app.use('/api/federated', federatedRouter);

// ─── 404 Handler ─────────────────────────────────────────────────────────────

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// ─── Error Handler ────────────────────────────────────────────────────────────

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(err.stack);
    res.status(500).json({ error: err.message });
  }
);

export default app;
