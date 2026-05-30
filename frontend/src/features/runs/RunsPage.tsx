import { useEffect, useState } from 'react';
import { getRuns, type Run } from '../../services/api';

export default function RunsPage() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getRuns()
      .then(setRuns)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load runs');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading runs…</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <section>
      <h1>Training Runs</h1>
      {runs.length === 0 ? (
        <p>No runs yet. Create one via POST /api/runs.</p>
      ) : (
        <table className="runs-table">
          <thead>
            <tr>
              <th>Experiment</th>
              <th>Run</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr key={run._id}>
                <td>{run.experimentName}</td>
                <td>{run.runName}</td>
                <td>{run.status}</td>
                <td>{new Date(run.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
