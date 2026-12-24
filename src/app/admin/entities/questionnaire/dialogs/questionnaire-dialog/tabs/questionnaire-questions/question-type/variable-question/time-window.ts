/**
 * Time window of a variable with an aggregation method. A bound is either
 * - absolute: a local date-time, e.g. "2026-12-01T08:00", or
 * - relative: an ISO-8601 duration counted back from the moment the questionnaire is answered,
 *   e.g. "-P7D" (7 days ago) or "-PT0M" (now).
 * An empty bound means no limit on that side.
 */
export type TimeWindowMode = 'absolute' | 'relative';

export const RELATIVE_UNITS = ['minutes', 'hours', 'days', 'weeks'] as const;
export type RelativeUnit = typeof RELATIVE_UNITS[number];

export interface RelativeBound {
  /** Amount of units ago, as typed by the user; '' means no bound. */
  amount: string;
  unit: RelativeUnit;
}

const UNIT_MS: Record<RelativeUnit, number> = {
  minutes: 60_000,
  hours: 3_600_000,
  days: 86_400_000,
  weeks: 604_800_000,
};

const DURATION_PATTERN = /^-?P(?:(\d+)W|(\d+)D|T(\d+)H|T(\d+)M)$/;

export function isRelativeBound(value: string | undefined): boolean {
  return !!value && DURATION_PATTERN.test(value);
}

export function toDuration({amount, unit}: RelativeBound): string {
  if (amount === '') return '';
  switch (unit) {
    case 'minutes': return `-PT${amount}M`;
    case 'hours': return `-PT${amount}H`;
    case 'days': return `-P${amount}D`;
    case 'weeks': return `-P${amount}W`;
  }
}

export function fromDuration(value: string | undefined, defaultUnit: RelativeUnit = 'days'): RelativeBound {
  const match = value ? DURATION_PATTERN.exec(value) : null;
  if (!match) return {amount: '', unit: defaultUnit};
  const [, weeks, days, hours, minutes] = match;
  if (weeks !== undefined) return {amount: weeks, unit: 'weeks'};
  if (days !== undefined) return {amount: days, unit: 'days'};
  if (hours !== undefined) return {amount: hours, unit: 'hours'};
  return {amount: minutes, unit: 'minutes'};
}

/** How long ago a relative bound is, in milliseconds; null when it is empty or not a whole number. */
export function relativeBoundMs({amount, unit}: RelativeBound): number | null {
  if (!/^\d+$/.test(amount)) return null;
  return Number(amount) * UNIT_MS[unit];
}

/**
 * Absolute bounds are saved as UTC instants (e.g. "2026-12-01T07:00:00.000Z"), which the data dashboard
 * backend accepts as `since`/`until`. The date-time input works in the editor's local time.
 */
export function toInstant(localDateTime: string): string {
  if (!localDateTime) return '';
  const date = new Date(localDateTime);
  return isNaN(date.getTime()) ? localDateTime : date.toISOString();
}

/** Formats a saved bound for a datetime-local input. Values without a zone (older questionnaires) are kept as is. */
export function toLocalDateTime(value: string): string {
  if (!value || !/(Z|[+-]\d{2}:?\d{2})$/.test(value)) return value;
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
