import { Router } from 'express';
import { handlePlacementStart, handlePlacementFinish, ApiHttpError } from '../api-handlers.js';
import { signalFromRequest } from '../request-signal.js';

const router = Router();

router.post('/start', async (req, res) => {
  try {
    const result = await handlePlacementStart(req.body, { env: process.env, signal: signalFromRequest(req, res) });
    res.json(result);
  } catch (error) {
    if (error instanceof ApiHttpError) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/finish', async (req, res) => {
  try {
    const result = await handlePlacementFinish(req.body, { env: process.env });
    res.json(result);
  } catch (error) {
    if (error instanceof ApiHttpError) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
