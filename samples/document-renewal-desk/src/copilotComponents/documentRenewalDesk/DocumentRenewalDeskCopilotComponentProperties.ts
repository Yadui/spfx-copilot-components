/**
 * Tool parameters for the Document Renewal Desk. Copilot fills these from the
 * user's request. The schema is exported as JSON Schema for the manifest.
 */
import { z } from 'zod';

export const propertiesSchema = z.object({
  band: z.enum(['Overdue', 'Due in 30 days', 'Due in 60 days', 'Due in 90 days', 'Later', 'Needs attention']).optional()
    .describe('Show only documents in this urgency band. Use when the user asks for overdue documents, documents due in 30, 60, or 90 days, or documents that need attention.'),
  search: z.string().optional()
    .describe('Show only documents whose name or type contains this text, for example "insurance", "lease", or "Contoso".'),
  siteUrl: z.string().optional()
    .describe('Absolute URL of the SharePoint site that holds the report and the actions list. Defaults to the current site.'),
  libraryPath: z.string().optional()
    .describe('Site-relative path of the library or folder that contains the "Expiry Reports" folder. Defaults to "Shared Documents".'),
  reportPath: z.string().optional()
    .describe('Site-relative or server-relative path of a specific JSON report. Defaults to the newest JSON report in the Expiry Reports folder.'),
  useMock: z.union([z.boolean(), z.string()]).optional()
    .describe('Pass false to read the real report from SharePoint. Defaults to true, which shows sample data.')
});

export type IDocumentRenewalDeskCopilotComponentProperties = z.infer<typeof propertiesSchema>;

export default z.toJSONSchema(propertiesSchema);
