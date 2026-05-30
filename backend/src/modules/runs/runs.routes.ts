import { Router } from 'express';
import * as runsService from './runs.service.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const runs = await runsService.getRuns();
    res.json(runs);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { experimentName, runName, status, framework, hyperparameters } =
      req.body;

    if (!experimentName || !runName) {
      res.status(400).json({ error: 'experimentName and runName are required' });
      return;
    }

    const run = await runsService.createRun({
      experimentName,
      runName,
      status,
      framework,
      hyperparameters,
    });

    res.status(201).json(run);
  } catch (err) {
    next(err);
  }
});

export default router;
