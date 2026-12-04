import { SPHttpClient, type SPHttpClientResponse } from '@microsoft/sp-http';
import type { IRenewalAction, IRenewalDocument, IRenewalReport, TDecision } from '../models/IRenewal';
import { isClosingDecision, type IRenewalDataService } from './IRenewalDataService';

export const ACTIONS_LIST_TITLE = 'Renewal Desk Actions';
export const REPORT_FOLDER = 'Expiry Reports';

interface ISpFile {
  Name: string;
  ServerRelativeUrl: string;
}

interface ISpActionItem {
  Id: number;
  DocumentId: string;
  DocumentName: string;
  KeyDate?: string;
  Decision: TDecision;
  RenewalOwner?: string;
  DecisionNote?: string;
  TaskStatus?: 'Open' | 'Done';
  Created: string;
  Author?: { Title: string };
}

const FIELDS: string[] = [
  '<Field Type="Text" DisplayName="DocumentId" Name="DocumentId" StaticName="DocumentId" />',
  '<Field Type="Text" DisplayName="DocumentName" Name="DocumentName" StaticName="DocumentName" />',
  '<Field Type="Text" DisplayName="KeyDate" Name="KeyDate" StaticName="KeyDate" />',
  '<Field Type="Text" DisplayName="Decision" Name="Decision" StaticName="Decision" />',
  '<Field Type="Text" DisplayName="RenewalOwner" Name="RenewalOwner" StaticName="RenewalOwner" />',
  '<Field Type="Note" DisplayName="DecisionNote" Name="DecisionNote" StaticName="DecisionNote" NumLines="6" />',
  '<Field Type="Choice" DisplayName="TaskStatus" Name="TaskStatus" StaticName="TaskStatus" Format="Dropdown"><Default>Open</Default><CHOICES><CHOICE>Open</CHOICE><CHOICE>Done</CHOICE></CHOICES></Field>'
];

const escapeOData = (value: string): string => value.replace(/'/g, "''");

/**
 * Reads the newest JSON report written by the document-expiry-renewal-tracker
 * skill and stores owner decisions in a "Renewal Desk Actions" list on the same
 * site. Read-only on documents: the only writes are to the actions list, which
 * is created on the first decision if it does not exist.
 */
export class SharePointRenewalDataService implements IRenewalDataService {
  public readonly isLive: boolean = true;

  public constructor(
    private readonly _client: SPHttpClient,
    private readonly _siteUrl: string,
    private readonly _reportFolder: string,
    private readonly _reportPath?: string
  ) {}

  public async getReport(): Promise<IRenewalReport> {
    const path = this._reportPath || await this._findNewestReport();
    const response = await this._client.get(
      `${this._siteUrl}/_api/web/GetFileByServerRelativePath(decodedurl='${escapeOData(path)}')/$value`,
      SPHttpClient.configurations.v1
    );
    await this._ensureOk(response, `Could not read the report file ${path}.`);
    const report = await response.json() as IRenewalReport;
    if (!Array.isArray(report.documents)) {
      throw new Error(`${path} is not a Document Expiry & Renewal Tracker JSON report.`);
    }
    return report;
  }

  public async getActions(): Promise<IRenewalAction[]> {
    const response = await this._client.get(
      `${this._siteUrl}/_api/web/lists/getbytitle('${ACTIONS_LIST_TITLE}')/items?$select=Id,DocumentId,DocumentName,KeyDate,Decision,RenewalOwner,DecisionNote,TaskStatus,Created,Author/Title&$expand=Author&$orderby=Created desc&$top=500`,
      SPHttpClient.configurations.v1,
      { headers: { Accept: 'application/json;odata=nometadata' } }
    );
    if (response.status === 404) {
      return [];
    }
    await this._ensureOk(response, 'Could not read the actions list.');
    const body = await response.json() as { value: ISpActionItem[] };
    return body.value.map((item) => ({
      id: item.Id,
      documentId: item.DocumentId,
      documentName: item.DocumentName,
      keyDate: item.KeyDate,
      decision: item.Decision,
      owner: item.RenewalOwner,
      note: item.DecisionNote,
      status: item.TaskStatus || 'Open',
      createdBy: item.Author?.Title,
      created: item.Created
    }));
  }

  public async saveDecision(doc: IRenewalDocument, decision: TDecision, owner: string, note: string): Promise<IRenewalAction> {
    await this._ensureActionsList();
    const status: 'Open' | 'Done' = isClosingDecision(decision) ? 'Done' : 'Open';
    const response = await this._client.post(
      `${this._siteUrl}/_api/web/lists/getbytitle('${ACTIONS_LIST_TITLE}')/items`,
      SPHttpClient.configurations.v1,
      {
        headers: {
          Accept: 'application/json;odata=nometadata',
          'Content-Type': 'application/json;odata=nometadata'
        },
        body: JSON.stringify({
          Title: `${decision}: ${doc.name}`.substring(0, 255),
          DocumentId: doc.id,
          DocumentName: doc.name.substring(0, 255),
          KeyDate: doc.keyDate || '',
          Decision: decision,
          RenewalOwner: owner.substring(0, 255),
          DecisionNote: note,
          TaskStatus: status
        })
      }
    );
    await this._ensureOk(response, 'Could not save the decision.');
    const item = await response.json() as { Id: number; Created: string };
    return {
      id: item.Id,
      documentId: doc.id,
      documentName: doc.name,
      keyDate: doc.keyDate,
      decision,
      owner,
      note,
      status,
      created: item.Created
    };
  }

  private async _findNewestReport(): Promise<string> {
    const response = await this._client.get(
      `${this._siteUrl}/_api/web/GetFolderByServerRelativePath(decodedurl='${escapeOData(this._reportFolder)}')/Files?$select=Name,ServerRelativeUrl,TimeLastModified&$orderby=TimeLastModified desc`,
      SPHttpClient.configurations.v1,
      { headers: { Accept: 'application/json;odata=nometadata' } }
    );
    await this._ensureOk(response, `Could not open the ${this._reportFolder} folder. Run the Document Expiry & Renewal Tracker skill first.`);
    const body = await response.json() as { value: ISpFile[] };
    const newest = body.value.find((file) => /\.json$/i.test(file.Name));
    if (!newest) {
      throw new Error(`No JSON report was found in ${this._reportFolder}. Run the Document Expiry & Renewal Tracker skill first.`);
    }
    return newest.ServerRelativeUrl;
  }

  private async _ensureActionsList(): Promise<void> {
    const check = await this._client.get(
      `${this._siteUrl}/_api/web/lists/getbytitle('${ACTIONS_LIST_TITLE}')?$select=Id`,
      SPHttpClient.configurations.v1,
      { headers: { Accept: 'application/json;odata=nometadata' } }
    );
    if (check.ok) {
      return;
    }

    const verbose = {
      Accept: 'application/json;odata=verbose',
      'Content-Type': 'application/json;odata=verbose'
    };
    const created = await this._client.post(
      `${this._siteUrl}/_api/web/lists`,
      SPHttpClient.configurations.v1,
      {
        headers: verbose,
        body: JSON.stringify({
          __metadata: { type: 'SP.List' },
          Title: ACTIONS_LIST_TITLE,
          Description: 'Renewal decisions and owners recorded from the Document Renewal Desk.',
          BaseTemplate: 100
        })
      }
    );
    await this._ensureOk(created, `Could not create the ${ACTIONS_LIST_TITLE} list.`);

    for (const schemaXml of FIELDS) {
      const field = await this._client.post(
        `${this._siteUrl}/_api/web/lists/getbytitle('${ACTIONS_LIST_TITLE}')/fields/createfieldasxml`,
        SPHttpClient.configurations.v1,
        {
          headers: verbose,
          body: JSON.stringify({
            parameters: {
              __metadata: { type: 'SP.XmlSchemaFieldCreationInformation' },
              SchemaXml: schemaXml,
              Options: 24
            }
          })
        }
      );
      await this._ensureOk(field, `Could not add a column to the ${ACTIONS_LIST_TITLE} list.`);
    }
  }

  private async _ensureOk(response: SPHttpClientResponse, message: string): Promise<void> {
    if (!response.ok) {
      let detail = '';
      try {
        detail = (await response.text()).substring(0, 300);
      } catch {
        detail = '';
      }
      throw new Error(`${message} (${response.status}) ${detail}`.trim());
    }
  }
}
