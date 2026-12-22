function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Merges configuration layers from lowest to highest priority, e.g. `deepMerge(defaults, file, remote)`.
 *
 * - Plain objects are merged recursively, so a layer only overrides the keys it sets.
 * - Arrays and primitives replace the value from lower layers.
 * - `undefined` values and keys prefixed with `_` (used as comments / disabled entries in the JSON file) are ignored.
 */
export function deepMerge<T>(base: T, ...overrides: unknown[]): T {
  return overrides.reduce<unknown>((acc, override) => mergeTwo(acc, override), base) as T;
}

function mergeTwo(base: unknown, override: unknown): unknown {
  if (override === undefined) return base;
  if (!isPlainObject(override)) return override;

  const result: Record<string, unknown> = isPlainObject(base) ? {...base} : {};
  for (const [key, value] of Object.entries(override)) {
    if (key.startsWith('_') || UNSAFE_KEYS.has(key) || value === undefined) continue;
    result[key] = mergeTwo(result[key], value);
  }
  return result;
}
