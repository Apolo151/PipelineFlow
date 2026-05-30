import type { CompareRun, MetricPoint, Run } from '../../services/api';

export const CHART_COLORS = [
  '#60a5fa',
  '#34d399',
  '#fbbf24',
  '#f87171',
  '#a78bfa',
  '#fb923c',
];

export function getMetricKeys(
  runs: Array<Pick<Run | CompareRun, 'metrics_history'>>,
): string[] {
  const keys = new Set<string>();
  for (const run of runs) {
    if (!run.metrics_history) continue;
    for (const key of Object.keys(run.metrics_history)) {
      keys.add(key);
    }
  }
  return Array.from(keys).sort();
}

export function buildChartData(
  metricKey: string,
  runs: Array<{
    _id: string;
    runName: string;
    experimentName: string;
    metrics_history?: Record<string, MetricPoint[]>;
  }>,
): Array<Record<string, number | string>> {
  const epochSet = new Set<number>();

  for (const run of runs) {
    const series = run.metrics_history?.[metricKey] ?? [];
    for (const point of series) {
      epochSet.add(point.epoch);
    }
  }

  const epochs = Array.from(epochSet).sort((a, b) => a - b);

  return epochs.map((epoch) => {
    const row: Record<string, number | string> = { epoch };
    for (const run of runs) {
      const series = run.metrics_history?.[metricKey] ?? [];
      const point = series.find((p) => p.epoch === epoch);
      if (point) {
        row[run._id] = point.value;
      }
    }
    return row;
  });
}

export function runSeriesLabel(run: {
  experimentName: string;
  runName: string;
}): string {
  return `${run.experimentName} / ${run.runName}`;
}
