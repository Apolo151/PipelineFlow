import mongoose from 'mongoose';
import { Run, type CreateRunInput, type MetricPoint } from './run.model.js';

export async function findAll(filters: Record<string, unknown> = {}) {
  return Run.find(filters).sort({ createdAt: -1 }).lean();
}

export async function findById(id: string) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Run.findById(id).lean();
}

export async function findByIds(ids: string[]) {
  const objectIds = ids.filter((id) => mongoose.isValidObjectId(id));
  return Run.find({ _id: { $in: objectIds } })
    .select('experimentName runName status metrics_history hyperparameters')
    .lean();
}

export async function create(data: CreateRunInput) {
  const run = new Run(data);
  return run.save();
}

export async function pushMetrics(
  id: string,
  metricName: string,
  points: MetricPoint[],
) {
  if (!mongoose.isValidObjectId(id)) return null;

  const key = `metrics_history.${metricName}`;
  return Run.findByIdAndUpdate(
    id,
    { $push: { [key]: { $each: points } } },
    { new: true },
  ).lean();
}
