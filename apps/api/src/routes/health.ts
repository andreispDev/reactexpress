import type { Health } from '@app/shared';
import { Router } from 'express';
import { env } from '../config/env.js';

/** Liveness: the process is up. Readiness: dependencies are reachable. */
export function healthRouter(checks: Array<() => Promise<void>> = []): Router {
  const router = Router();

  router.get('/live', (_req, res) => {
    res.json({ status: 'ok' });
  });

  router.get('/ready', async (req, res) => {
    try {
      await Promise.all(checks.map((check) => check()));
      res.json({
        status: 'ok',
        uptime: process.uptime(),
        version: env.APP_VERSION,
      } satisfies Health);
    } catch (err) {
      req.log.error({ err }, 'Readiness check failed');
      res.status(503).json({
        status: 'degraded',
        uptime: process.uptime(),
        version: env.APP_VERSION,
      } satisfies Health);
    }
  });

  return router;
}
