export function parseHyperparameterFilters(
  query: Record<string, unknown>,
): Record<string, unknown> {
  const filters: Record<string, unknown> = {};

  for (const [key, rawValue] of Object.entries(query)) {
    if (!key.startsWith('hyperparameters.')) continue;

    const value = Array.isArray(rawValue)
      ? String(rawValue[0])
      : rawValue !== undefined && rawValue !== null
        ? String(rawValue)
        : undefined;
    if (value === undefined) continue;

    const opMatch = key.match(/^hyperparameters\.(.+?)\[(lte|gte|lt|gt|eq)\]$/);
    if (opMatch) {
      const [, field, op] = opMatch;
      const mongoKey = `hyperparameters.${field}`;
      const parsed = Number(value);
      const operand = Number.isNaN(parsed) ? value : parsed;
      const existing = filters[mongoKey];

      if (existing && typeof existing === 'object' && !Array.isArray(existing)) {
        filters[mongoKey] = { ...existing, [`$${op}`]: operand };
      } else {
        filters[mongoKey] = { [`$${op}`]: operand };
      }
      continue;
    }

    const parsed = Number(value);
    filters[key] = Number.isNaN(parsed) ? value : parsed;
  }

  return filters;
}
