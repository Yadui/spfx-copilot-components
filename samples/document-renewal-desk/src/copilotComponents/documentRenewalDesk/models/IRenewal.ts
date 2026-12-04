export type TDocumentStatus = 'Dated' | 'No date found' | 'Unreadable' | 'Review needed';
export type TDateType = 'Expiry' | 'Renewal' | 'Cancel-by';
export type TConfidence = 'High' | 'Medium' | 'Low';
export type TBand = 'Overdue' | 'Due in 30 days' | 'Due in 60 days' | 'Due in 90 days' | 'Later' | 'Needs attention';
export type TDecision = 'Renewed' | 'Will renew' | 'Will cancel' | 'Not needed' | 'Needs review';

/** One date found in a document that has several conflicting dates. */
export interface IDateFound {
  date: string;
  location: string;
}

/** One document from the expiry report. */
export interface IRenewalDocument {
  id: string;
  name: string;
  url?: string;
  type: string;
  status: TDocumentStatus;
  /** The date that matters most: the cancel-by date when known, otherwise expiry or renewal. ISO date. */
  keyDate?: string;
  dateType?: TDateType;
  /** The expiry or renewal date itself, when keyDate is a cancel-by date. ISO date. */
  expiryOrRenewalDate?: string;
  noticePeriod?: string;
  autoRenews?: 'Yes' | 'No' | 'Not stated';
  source?: string;
  confidence?: TConfidence;
  evidence?: string;
  /** Why the document needs attention (No date found, Unreadable, Review needed). */
  reason?: string;
  datesFound?: IDateFound[];
}

/** The JSON companion file written by the document-expiry-renewal-tracker skill. */
export interface IRenewalReport {
  library: string;
  generated: string;
  windowDays?: number;
  documentsRead: number;
  reportUrl?: string;
  documents: IRenewalDocument[];
}

/** A decision an owner recorded for a document (one item in the actions list). */
export interface IRenewalAction {
  id?: number;
  documentId: string;
  documentName: string;
  keyDate?: string;
  decision: TDecision;
  owner?: string;
  note?: string;
  status: 'Open' | 'Done';
  createdBy?: string;
  created?: string;
}
