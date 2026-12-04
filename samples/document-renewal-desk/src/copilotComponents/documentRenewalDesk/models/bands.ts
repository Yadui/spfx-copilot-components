import type { IRenewalDocument, TBand } from './IRenewal';

const DAY_MS = 24 * 60 * 60 * 1000;

const toUtcDay = (value: Date): number => Date.UTC(value.getFullYear(), value.getMonth(), value.getDate());

/** Whole calendar days from today to an ISO date (negative when the date has passed). */
export const daysUntil = (isoDate: string, today: Date = new Date()): number | undefined => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) {
    return undefined;
  }
  const target = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Math.round((target - toUtcDay(today)) / DAY_MS);
};

/**
 * Urgency band, using the same exclusive bands as the skill's report. Bands are
 * worked out from today's date, so they stay correct as the report gets older.
 */
export const bandFor = (doc: IRenewalDocument, today: Date = new Date()): TBand => {
  if (doc.status !== 'Dated' || !doc.keyDate) {
    return 'Needs attention';
  }
  const days = daysUntil(doc.keyDate, today);
  if (days === undefined) {
    return 'Needs attention';
  }
  if (days < 0) {
    return 'Overdue';
  }
  if (days <= 30) {
    return 'Due in 30 days';
  }
  if (days <= 60) {
    return 'Due in 60 days';
  }
  if (days <= 90) {
    return 'Due in 90 days';
  }
  return 'Later';
};

export const BAND_ORDER: TBand[] = ['Overdue', 'Due in 30 days', 'Due in 60 days', 'Due in 90 days', 'Later', 'Needs attention'];
