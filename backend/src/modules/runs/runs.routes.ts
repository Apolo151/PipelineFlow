import { Router } from 'express';
import { parseHyperparameterFilters } from './queryFilters.js';
import * as runsService from './runs.service.js';

const router = Router();

router.get('/compare', async (req, res, next) => {
  try {
    const rawIds = req.query.ids;
    const ids =
      typeof rawIds === 'string'
        ? rawIds.split(',').map((id) => id.trim()).filter(Boolean)
        : Array.isArray(rawIds)
          ? rawIds.flatMap((id) =>
              typeof id === 'string' ? id.split(',').map((s) => s.trim()) : [],
            )
          : [];

    if (ids.length === 0) {
      res.status(400).json({ error: 'ids query parameter is required' });
      return;
    }

    const runs = await runsService.compareRuns(ids);
    res.json(runs);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const filters = parseHyperparameterFilters(req.query);
    const runs = await runsService.getRuns(filters);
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

router.get('/:id', async (req, res, next) => {
  try {
    const run = await runsService.getRunById(req.params.id);
    if (!run) {
      res.status(404).json({ error: 'Run not found' });
      return;
    }
    res.json(run);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/metrics', async (req, res, next) => {
  try {
    const { metricName, points } = req.body;

    if (!metricName || !Array.isArray(points) || points.length === 0) {
      res
        .status(400)
        .json({ error: 'metricName and a non-empty points array are required' });
      return;
    }

    const run = await runsService.addMetrics(
      String(req.params.id),
      metricName,
      points,
    );

    if (!run) {
      res.status(404).json({ error: 'Run not found' });
      return;
    }

    res.status(201).json(run);
  } catch (err) {
    next(err);
  }
});

export default router;
