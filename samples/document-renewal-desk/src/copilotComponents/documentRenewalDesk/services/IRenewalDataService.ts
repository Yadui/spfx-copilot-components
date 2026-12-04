import type { IRenewalAction, IRenewalDocument, IRenewalReport, TDecision } from '../models/IRenewal';

export interface IRenewalDataService {
  readonly isLive: boolean;
  getReport(): Promise<IRenewalReport>;
  getActions(): Promise<IRenewalAction[]>;
  saveDecision(doc: IRenewalDocument, decision: TDecision, owner: string, note: string): Promise<IRenewalAction>;
}

/** Decisions that close the item; the others stay open as tasks. */
export const isClosingDecision = (decision: TDecision): boolean => decision === 'Renewed' || decision === 'Not needed';
