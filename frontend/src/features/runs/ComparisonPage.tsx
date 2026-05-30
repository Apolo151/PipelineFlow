import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
import { compareRuns, type CompareRun } from '../../services/api';
import {
  buildChartData,
  CHART_COLORS,
  getMetricKeys,
  runSeriesLabel,
} from './metricChartUtils';

export default function ComparisonPage() {
  const [searchParams] = useSearchParams();
  const idsParam = searchParams.get('ids') ?? '';
  const ids = idsParam.split(',').map((id) => id.trim()).filter(Boolean);

  const [runs, setRuns] = useState<CompareRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ids.length < 2) {
      setLoading(false);
      return;
    }
    compareRuns(ids)
      .then(setRuns)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load comparison');
      })
      .finally(() => setLoading(false));
  }, [idsParam]);

  if (ids.length < 2) {
    return (
      <section>
        <p>
          <Link to="/runs">← Back to runs</Link>
        </p>
        <p>Select at least two runs to compare.</p>
      </section>
    );
  }

  if (loading) return <p>Loading comparison…</p>;
  if (error) return <p className="error">{error}</p>;

  const metricKeys = getMetricKeys(runs);

  return (
    <section>
      <p>
        <Link to="/runs">← Back to runs</Link>
      </p>
      <h1>Run Comparison</h1>
      <p className="compare-meta">Comparing {runs.length} runs</p>

      {metricKeys.length === 0 ? (
        <p>No metrics to compare yet.</p>
      ) : (
        metricKeys.map((metricKey) => (
          <div key={metricKey} className="chart-block">
            <h2>{metricKey}</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={buildChartData(metricKey, runs)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="epoch" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip />
                <Legend />
                {runs.map((run, index) => (
                  <Line
                    key={run._id}
                    type="monotone"
                    dataKey={run._id}
                    name={runSeriesLabel(run)}
                    stroke={CHART_COLORS[index % CHART_COLORS.length]}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        ))
      )}
    </section>
  );
}
