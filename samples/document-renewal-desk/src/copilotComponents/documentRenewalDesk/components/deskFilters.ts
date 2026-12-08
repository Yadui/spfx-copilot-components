import type { IRenewalAction, IRenewalDocument, TBand } from '../models/IRenewal';
import { BAND_ORDER, bandFor } from '../models/bands';

/** Bands that count as "due within 90 days". */
export const DUE_BANDS: TBand[] = ['Overdue', 'Due in 30 days', 'Due in 60 days', 'Due in 90 days'];

export interface IDeskFilter {
  band?: TBand;
  /** Free text matched against the document name and type. */
  query?: string;
  /** When false, documents that already have a decision are left out. */
  showDecided?: boolean;
}

/** The newest decision recorded for a document, if any. */
export const latestActionFor = (actions: IRenewalAction[], documentId: string): IRenewalAction | undefined =>
  actions
    .filter((action) => action.documentId === documentId)
    .sort((x, y) => (y.created || '').localeCompare(x.created || ''))[0];

/** Documents sorted by urgency band, then key date, then name. */
export const sortDocuments = (documents: IRenewalDocument[], today: Date = new Date()): IRenewalDocument[] =>
  [...documents].sort((x, y) =>
    BAND_ORDER.indexOf(bandFor(x, today)) - BAND_ORDER.indexOf(bandFor(y, today)) ||
    (x.keyDate || '').localeCompare(y.keyDate || '') ||
    x.name.localeCompare(y.name));

const containsText = (value: string | undefined, query: string): boolean =>
  (value || '').toLowerCase().indexOf(query) !== -1;

/** Applies the band, text, and decided filters used by both the inline card and the full-screen desk. */
export const filterDocuments = (
  documents: IRenewalDocument[],
  actions: IRenewalAction[],
  filter: IDeskFilter,
  today: Date = new Date()
): IRenewalDocument[] => {
  const query = (filter.query || '').trim().toLowerCase();
  return documents.filter((doc) => {
    if (filter.band && bandFor(doc, today) !== filter.band) {
      return false;
    }
    if (filter.showDecided === false && latestActionFor(actions, doc.id)) {
      return false;
    }
    return !query || containsText(doc.name, query) || containsText(doc.type, query);
  });
};

/**
 * The document the inline card highlights: the most urgent undecided one that
 * matches the requested filters. Without a band filter, only documents due
 * within 90 days (or overdue) are considered.
 */
export const selectMostUrgent = (
  documents: IRenewalDocument[],
  actions: IRenewalAction[],
  filter: IDeskFilter,
  today: Date = new Date()
): IRenewalDocument | undefined =>
  filterDocuments(sortDocuments(documents, today), actions, { ...filter, showDecided: false }, today)
    .find((doc) => Boolean(filter.band) || DUE_BANDS.indexOf(bandFor(doc, today)) !== -1);
