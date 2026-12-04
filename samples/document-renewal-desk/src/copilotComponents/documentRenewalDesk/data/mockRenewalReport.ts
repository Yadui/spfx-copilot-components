import type { IRenewalReport } from '../models/IRenewal';

/** ISO date a number of days from today, so the sample always has documents in every band. */
const fromToday = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (value: number): string => (value < 10 ? `0${value}` : String(value));
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** Sample report with fictional documents, in the shape the skill's JSON companion uses. */
export const getMockRenewalReport = (): IRenewalReport => ({
  library: 'Shared Documents/Supplier Agreements',
  generated: new Date().toISOString(),
  windowDays: 90,
  documentsRead: 9,
  documents: [
    {
      id: 'northwind-insurance-certificate',
      name: 'Northwind Insurance Certificate.pdf',
      type: 'Insurance certificate',
      status: 'Dated',
      keyDate: fromToday(-6),
      dateType: 'Expiry',
      autoRenews: 'No',
      source: 'Stated in text',
      confidence: 'High',
      evidence: 'Period of insurance ends on the date shown in the schedule.'
    },
    {
      id: 'contoso-facilities-services-agreement',
      name: 'Contoso Facilities Services Agreement.docx',
      type: 'Contract',
      status: 'Dated',
      keyDate: fromToday(12),
      dateType: 'Cancel-by',
      expiryOrRenewalDate: fromToday(102),
      noticePeriod: '90 days',
      autoRenews: 'Yes',
      source: 'Calculated',
      confidence: 'Medium',
      evidence: 'This agreement renews automatically for 12 months unless either party gives 90 days written notice.'
    },
    {
      id: 'fabrikam-software-license',
      name: 'Fabrikam Software License.pdf',
      type: 'License',
      status: 'Dated',
      keyDate: fromToday(27),
      dateType: 'Expiry',
      autoRenews: 'Not stated',
      source: 'Stated in text',
      confidence: 'High',
      evidence: 'The license term expires at the end of the subscription period.'
    },
    {
      id: 'iso-27001-certificate',
      name: 'ISO 27001 Certificate.pdf',
      type: 'Certificate',
      status: 'Dated',
      keyDate: fromToday(48),
      dateType: 'Expiry',
      autoRenews: 'No',
      source: 'From metadata',
      confidence: 'High',
      evidence: 'Expiry Date column.'
    },
    {
      id: 'adventure-works-lease',
      name: 'Adventure Works Office Lease.docx',
      type: 'Lease',
      status: 'Dated',
      keyDate: fromToday(84),
      dateType: 'Renewal',
      noticePeriod: 'Not stated',
      autoRenews: 'Yes',
      source: 'Stated in text',
      confidence: 'High',
      evidence: 'The lease will renew for a further term of three years on the renewal date.'
    },
    {
      id: 'tailspin-cleaning-contract',
      name: 'Tailspin Cleaning Contract.pdf',
      type: 'Contract',
      status: 'Dated',
      keyDate: fromToday(160),
      dateType: 'Expiry',
      autoRenews: 'No',
      source: 'Stated in text',
      confidence: 'High',
      evidence: 'The term of this contract ends on the expiry date set out in Schedule 1.'
    },
    {
      id: 'litware-maintenance-agreement',
      name: 'Litware Maintenance Agreement.docx',
      type: 'Contract',
      status: 'Review needed',
      reason: 'Multiple dates found: the original term and an amendment give different end dates.',
      datesFound: [
        { date: fromToday(20), location: 'Clause 3.1 Term' },
        { date: fromToday(385), location: 'Amendment 1, paragraph 2' }
      ]
    },
    {
      id: 'wingtip-supplier-nda',
      name: 'Wingtip Supplier NDA.pdf',
      type: 'Agreement',
      status: 'No date found',
      reason: 'No expiry, renewal, or term is stated.'
    },
    {
      id: 'scanned-fire-safety-certificate',
      name: 'Fire Safety Certificate (scan).pdf',
      type: 'Certificate',
      status: 'Unreadable',
      reason: 'Image-only PDF with no text layer.'
    }
  ]
});
