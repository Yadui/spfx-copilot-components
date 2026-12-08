import { getMockRenewalReport } from '../data/mockRenewalReport';
import type { IRenewalAction } from '../models/IRenewal';
import { bandFor, daysUntil } from '../models/bands';
import { filterDocuments, selectMostUrgent, sortDocuments } from './deskFilters';

describe('Document Renewal Desk filters', () => {
  const documents = getMockRenewalReport().documents;

  it('picks the most urgent document from the requested band only', () => {
    const top = selectMostUrgent(documents, [], { band: 'Due in 60 days' });
    expect(top).toBeDefined();
    expect(bandFor(top!)).toBe('Due in 60 days');
  });

  it('picks from Later or Needs attention when that band is requested', () => {
    expect(bandFor(selectMostUrgent(documents, [], { band: 'Later' })!)).toBe('Later');
    expect(bandFor(selectMostUrgent(documents, [], { band: 'Needs attention' })!)).toBe('Needs attention');
  });

  it('applies the requested search text to the most urgent document', () => {
    const top = selectMostUrgent(documents, [], { query: 'lease' });
    expect(top?.name.toLowerCase()).toContain('lease');
  });

  it('shows no document when nothing matches the filters', () => {
    expect(selectMostUrgent(documents, [], { query: 'no such document' })).toBeUndefined();
    expect(selectMostUrgent(documents, [], { band: 'Overdue', query: 'lease' })).toBeUndefined();
  });

  it('skips documents that already have a decision', () => {
    const first = sortDocuments(documents)[0];
    const decided: IRenewalAction[] = [{ documentId: first.id, documentName: first.name, decision: 'Will renew', status: 'Open' }];
    expect(selectMostUrgent(documents, decided, {})?.id).not.toBe(first.id);
    expect(filterDocuments(documents, decided, { showDecided: false }).some((doc) => doc.id === first.id)).toBe(false);
  });

  it('works out bands from the given date', () => {
    const today = new Date(2026, 11, 4);
    expect(daysUntil('2026-12-04', today)).toBe(0);
    expect(bandFor({ id: 'a', name: 'a', type: 't', status: 'Dated', keyDate: '2026-12-03' }, today)).toBe('Overdue');
    expect(bandFor({ id: 'b', name: 'b', type: 't', status: 'Dated', keyDate: '2027-01-03' }, today)).toBe('Due in 30 days');
    expect(bandFor({ id: 'c', name: 'c', type: 't', status: 'Dated', keyDate: '2027-01-04' }, today)).toBe('Due in 60 days');
    expect(bandFor({ id: 'd', name: 'd', type: 't', status: 'No date found' }, today)).toBe('Needs attention');
  });
});
