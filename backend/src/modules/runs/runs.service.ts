import * as repository from './runs.repository.js';
import type { CreateRunInput, MetricPoint } from './run.model.js';

export async function getRuns(filters: Record<string, unknown> = {}) {
  return repository.findAll(filters);
}

export async function getRunById(id: string) {
  return repository.findById(id);
}

export async function createRun(data: CreateRunInput) {
  return repository.create(data);
}

export async function compareRuns(ids: string[]) {
  return repository.findByIds(ids);
}

export async function addMetrics(
  id: string,
  metricName: string,
  points: MetricPoint[],
) {
  return repository.pushMetrics(id, metricName, points);
}
