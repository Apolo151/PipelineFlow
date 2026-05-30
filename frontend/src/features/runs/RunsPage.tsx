import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getRuns, type Run, type RunFilters } from '../../services/api';

export default function RunsPage() {
  const navigate = useNavigate();
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [optimizer, setOptimizer] = useState('');
  const [learningRateLte, setLearningRateLte] = useState('');
  const [appliedFilters, setAppliedFilters] = useState<RunFilters>({});

  const loadRuns = useCallback((filters?: RunFilters) => {
    setLoading(true);
    setError(null);
    getRuns(filters)
      .then(setRuns)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load runs');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadRuns(appliedFilters);
  }, [appliedFilters, loadRuns]);

  function handleFilterSubmit(e: React.FormEvent) {
    e.preventDefault();
    const filters: RunFilters = {};
    if (optimizer.trim()) filters.optimizer = optimizer.trim();
    if (learningRateLte.trim()) filters.learningRateLte = learningRateLte.trim();
    setAppliedFilters(filters);
    setSelectedIds(new Set());
  }

  function handleClearFilters() {
    setOptimizer('');
    setLearningRateLte('');
    setAppliedFilters({});
    setSelectedIds(new Set());
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleCompare() {
    if (selectedIds.size < 2) return;
    navigate(`/runs/compare?ids=${Array.from(selectedIds).join(',')}`);
  }

  return (
    <section>
      <h1>Training Runs</h1>

      <form className="filter-bar" onSubmit={handleFilterSubmit}>
        <label>
          Optimizer
          <input
            type="text"
            value={optimizer}
            onChange={(e) => setOptimizer(e.target.value)}
            placeholder="e.g. AdamW"
          />
        </label>
        <label>
          Learning rate ≤
          <input
            type="number"
            step="any"
            value={learningRateLte}
            onChange={(e) => setLearningRateLte(e.target.value)}
            placeholder="e.g. 0.001"
          />
        </label>
        <button type="submit">Apply filters</button>
        <button type="button" onClick={handleClearFilters}>
          Clear
        </button>
      </form>

      <div className="runs-actions">
        <button
          type="button"
          disabled={selectedIds.size < 2}
          onClick={handleCompare}
        >
          Compare selected ({selectedIds.size})
        </button>
      </div>

      {loading && <p>Loading runs…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && runs.length === 0 && (
        <p>No runs match the current filters.</p>
      )}

      {!loading && !error && runs.length > 0 && (
        <table className="runs-table">
          <thead>
            <tr>
              <th></th>
              <th>Experiment</th>
              <th>Run</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr key={run._id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedIds.has(run._id)}
                    onChange={() => toggleSelect(run._id)}
                    aria-label={`Select ${run.runName}`}
                  />
                </td>
                <td>{run.experimentName}</td>
                <td>
                  <Link to={`/runs/${run._id}`}>{run.runName}</Link>
                </td>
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
