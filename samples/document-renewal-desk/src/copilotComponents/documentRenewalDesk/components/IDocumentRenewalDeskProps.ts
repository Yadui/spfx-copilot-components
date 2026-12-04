import type {
  ICopilotComponentHostContext,
  SPCopilotDisplayMode
} from '@microsoft/sp-copilot-component';
import type { TBand } from '../models/IRenewal';
import type { IRenewalDataService } from '../services/IRenewalDataService';

export interface IDocumentRenewalDeskStrings {
  Title: string;
  ReviewAllLabel: string;
  LoadingLabel: string;
  ErrorTitle: string;
  NoDocumentsLabel: string;
  NoMatchesLabel: string;
  SampleDataLabel: string;
  LiveDataLabel: string;
  DocumentsReadLabel: string;
  OpenLabel: string;
  DecidedLabel: string;
  MostUrgentLabel: string;
  OverdueLabel: string;
  Due30Label: string;
  Due60Label: string;
  Due90Label: string;
  LaterLabel: string;
  AttentionLabel: string;
  AllBandsLabel: string;
  SearchPlaceholder: string;
  ShowDecidedLabel: string;
  KeyDateLabel: string;
  DaysLeftLabel: string;
  DaysOverdueLabel: string;
  DueTodayLabel: string;
  DateTypeLabel: string;
  ExpiryOrRenewalLabel: string;
  NoticeLabel: string;
  AutoRenewsLabel: string;
  SourceLabel: string;
  ConfidenceLabel: string;
  EvidenceLabel: string;
  DatesFoundLabel: string;
  CheckSourceNotice: string;
  OwnerLabel: string;
  OwnerPlaceholder: string;
  NotePlaceholder: string;
  DecisionLabel: string;
  RenewedButton: string;
  WillRenewButton: string;
  WillCancelButton: string;
  NotNeededButton: string;
  NeedsReviewButton: string;
  SavingLabel: string;
  SavedLabel: string;
  SampleSavedLabel: string;
  OwnerSetLabel: string;
  DecidedByLabel: string;
  DraftReminderLabel: string;
  SummarizeLabel: string;
  OpenReportLabel: string;
  SampleNotice: string;
  ReadOnlyNotice: string;
  SampleReadOnlyNotice: string;
}

export interface IDocumentRenewalDeskProps {
  dataService: IRenewalDataService;
  band?: TBand;
  search?: string;
  hostContext: ICopilotComponentHostContext;
  onRequestDisplayMode: (mode: SPCopilotDisplayMode) => Promise<void>;
  onSendFollowUp: (message: string) => Promise<boolean>;
  targetDocument: Document | undefined;
  strings: IDocumentRenewalDeskStrings;
}
