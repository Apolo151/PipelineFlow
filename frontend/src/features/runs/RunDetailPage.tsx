import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getRun, type Run } from '../../services/api';
import { buildChartData, getMetricKeys } from './metricChartUtils';

export default function RunDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [run, setRun] = useState<Run | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getRun(id)
      .then(setRun)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load run');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Loading run…</p>;
  if (error) return <p className="error">{error}</p>;
  if (!run) return <p>Run not found.</p>;

  const metricKeys = getMetricKeys([run]);

  return (
    <section>
      <p>
        <Link to="/runs">← Back to runs</Link>
      </p>
      <h1>
        {run.experimentName} / {run.runName}
      </h1>
      <p>
        Status: <strong>{run.status}</strong>
      </p>

      {run.hyperparameters && Object.keys(run.hyperparameters).length > 0 && (
        <div className="hyperparameters">
          <h2>Hyperparameters</h2>
          <ul>
            {Object.entries(run.hyperparameters).map(([key, value]) => (
              <li key={key}>
                <code>{key}</code>: {String(value)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {metricKeys.length === 0 ? (
        <p>No metrics recorded yet.</p>
      ) : (
        metricKeys.map((metricKey) => (
          <div key={metricKey} className="chart-block">
            <h2>{metricKey}</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={buildChartData(metricKey, [run])}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="epoch" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey={run._id}
                  name={run.runName}
                  stroke="#60a5fa"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ))
      )}
    </section>
  );
}
