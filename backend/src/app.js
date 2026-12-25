import express from 'express';
import { getDbStatus } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  const dbStatus = getDbStatus();
  res.status(200).json({
    success: true,
    service: 'EduNexa API',
    status: 'healthy',
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health/db', (req, res) => {
  const dbStatus = getDbStatus();
  const isConnected = dbStatus.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

app.use(notFound);
app.use(errorHandler);

export default app;
