import { Run, type CreateRunInput } from './run.model.js';

export async function findAll() {
  return Run.find().sort({ createdAt: -1 }).lean();
}

export async function create(data: CreateRunInput) {
  const run = new Run(data);
  return run.save();
}
