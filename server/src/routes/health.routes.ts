import { Router } from 'express';
import { HealthMiddleware } from '../middlewares/health.middleware';

const router = Router();
const healthMiddleware = HealthMiddleware.getInstance();

// Health check endpoint
router.get('/health', (req, res, next) => {
  healthMiddleware.healthCheck(req, res, next);
});

// Readiness probe (per Kubernetes)
router.get('/ready', (req, res, next) => {
  healthMiddleware.readinessCheck(req, res, next);
});

// Liveness probe (per Kubernetes)
router.get('/live', (req, res, next) => {
  healthMiddleware.livenessCheck(req, res, next);
});

// Metrics endpoint (per monitoring)
router.get('/metrics', (req, res) => {
  const metrics = {
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cpu: process.cpuUsage(),
    version: process.version,
    platform: process.platform,
    arch: process.arch
  };
  
  res.json(metrics);
});

export default router;

