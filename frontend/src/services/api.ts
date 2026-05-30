const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';

export type MetricPoint = {
  epoch: number;
  value: number;
  timestamp?: string;
};

export type Run = {
  _id: string;
  experimentName: string;
  runName: string;
  status: 'RUNNING' | 'SUCCEEDED' | 'FAILED';
  framework?: string;
  hyperparameters?: Record<string, unknown>;
  metrics_history?: Record<string, MetricPoint[]>;
  createdAt: string;
};

export type RunFilters = {
  optimizer?: string;
  learningRateLte?: string;
};

export type CompareRun = Pick<
  Run,
  '_id' | 'experimentName' | 'runName' | 'status' | 'metrics_history' | 'hyperparameters'
>;

function buildFilterQuery(filters?: RunFilters): string {
  if (!filters) return '';
  const params = new URLSearchParams();
  if (filters.optimizer) {
    params.set('hyperparameters.optimizer', filters.optimizer);
  }
  if (filters.learningRateLte) {
    params.set('hyperparameters.learning_rate[lte]', filters.learningRateLte);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function getRuns(filters?: RunFilters): Promise<Run[]> {
  const res = await fetch(`${API_BASE}/api/runs${buildFilterQuery(filters)}`);
  return handleResponse<Run[]>(res);
}

export async function getRun(id: string): Promise<Run> {
  const res = await fetch(`${API_BASE}/api/runs/${id}`);
  return handleResponse<Run>(res);
}

export async function compareRuns(ids: string[]): Promise<CompareRun[]> {
  const params = new URLSearchParams({ ids: ids.join(',') });
  const res = await fetch(`${API_BASE}/api/runs/compare?${params}`);
  return handleResponse<CompareRun[]>(res);
}

export async function addMetrics(
  id: string,
  metricName: string,
  points: MetricPoint[],
): Promise<Run> {
  const res = await fetch(`${API_BASE}/api/runs/${id}/metrics`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ metricName, points }),
  });
  return handleResponse<Run>(res);
}
