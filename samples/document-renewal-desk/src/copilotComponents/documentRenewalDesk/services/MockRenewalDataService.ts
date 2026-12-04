import { getMockRenewalReport } from '../data/mockRenewalReport';
import type { IRenewalAction, IRenewalDocument, IRenewalReport, TDecision } from '../models/IRenewal';
import { isClosingDecision, type IRenewalDataService } from './IRenewalDataService';

/** In-memory data service. Decisions last until the component is closed. */
export class MockRenewalDataService implements IRenewalDataService {
  public readonly isLive: boolean = false;
  private readonly _actions: IRenewalAction[] = [];

  public async getReport(): Promise<IRenewalReport> {
    return getMockRenewalReport();
  }

  public async getActions(): Promise<IRenewalAction[]> {
    return [...this._actions];
  }

  public async saveDecision(doc: IRenewalDocument, decision: TDecision, owner: string, note: string): Promise<IRenewalAction> {
    const action: IRenewalAction = {
      id: this._actions.length + 1,
      documentId: doc.id,
      documentName: doc.name,
      keyDate: doc.keyDate,
      decision,
      owner,
      note,
      status: isClosingDecision(decision) ? 'Done' : 'Open',
      created: new Date().toISOString()
    };
    this._actions.push(action);
    return action;
  }
}
