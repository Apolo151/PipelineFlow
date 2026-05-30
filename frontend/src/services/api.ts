const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';

export type Run = {
  _id: string;
  experimentName: string;
  runName: string;
  status: 'RUNNING' | 'SUCCEEDED' | 'FAILED';
  framework?: string;
  hyperparameters?: Record<string, unknown>;
  createdAt: string;
};

export async function getRuns(): Promise<Run[]> {
  const res = await fetch(`${API_BASE}/api/runs`);
  if (!res.ok) {
    throw new Error(`Failed to fetch runs: ${res.status}`);
  }
  return res.json() as Promise<Run[]>;
}
