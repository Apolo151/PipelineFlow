import * as repository from './runs.repository.js';
import type { CreateRunInput } from './run.model.js';

export async function getRuns() {
  return repository.findAll();
}

export async function createRun(data: CreateRunInput) {
  return repository.create(data);
}
