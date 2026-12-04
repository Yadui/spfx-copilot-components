# Document Renewal Desk

## Summary

Document Renewal Desk is an SPFx 1.24 Copilot UX component for keeping track of contracts, certificates, insurance documents, and policies that are overdue or coming due. Inside Copilot chat, it shows each document by urgency with its key date, cancel-by date, notice period, auto-renewal, and the evidence for the date. Owners record who handles each renewal and what happens next, and each decision is saved to a SharePoint list.

It is the interactive companion to the [Document Expiry & Renewal Tracker](https://github.com/pnp/sharepoint-skills/tree/main/Skills/document-expiry-renewal-tracker) SharePoint skill. The skill reads the documents and finds the dates, and this desk is where owners act on them.

### Inline

![Inline summary card with urgency counts and the most urgent document](assets/preview.png)

### Full screen

![Full-screen desk with the document list by urgency, the key date and evidence, and decision buttons](assets/screenshot-fullscreen.png)

## Compatibility

![SPFx 1.24.1](https://img.shields.io/badge/SPFx-1.24.1-green.svg)
![Node.js v22](https://img.shields.io/badge/Node.js-v22-green.svg)
![React 18](https://img.shields.io/badge/React-18-green.svg)
![Compatible with SharePoint Online](https://img.shields.io/badge/SharePoint%20Online-Compatible-green.svg)
![Compatible with Microsoft Copilot](https://img.shields.io/badge/Microsoft%20Copilot-Compatible-green.svg)

## Applies to

- [SharePoint Framework](https://learn.microsoft.com/sharepoint/dev/spfx/sharepoint-framework-overview)
- [Microsoft Copilot extensibility](https://learn.microsoft.com/microsoft-365-copilot/extensibility/)
- [Microsoft 365 tenant](https://learn.microsoft.com/sharepoint/dev/spfx/set-up-your-development-environment)

> Get your own free development tenant by subscribing to the [Microsoft 365 developer program](https://aka.ms/m365/devprogram)

## Contributors

- [Manish Yadav](https://github.com/monty0007)

## Version history

| Version | Date             | Comments        |
| ------- | ---------------- | --------------- |
| 1.0     | December 4, 2026 | Initial release |

## Prerequisites

- A Microsoft 365 tenant with a SharePoint App Catalog and a Microsoft 365 Copilot license.
- For sample data: nothing else. The desk opens with nine sample documents whose dates are set relative to today, so every urgency band has content.
- For live data:
  - A JSON report from the Document Expiry & Renewal Tracker skill, saved in an `Expiry Reports` folder in a document library. By default, the desk reads the newest `.json` file in `Shared Documents/Expiry Reports` on the current site. The JSON format is described in [the data format section](#json-report-format).
  - Users who record decisions need permission to add items to the site. The desk creates the **Renewal Desk Actions** list on the first decision if it doesn't exist. That requires permission to manage lists, so a site owner should record the first decision.

## Minimal path to awesome

- Clone this repository (or [download this solution as a .ZIP file](https://pnp.github.io/download-partial/?url=https://github.com/pnp/spfx-copilot-components/tree/main/samples/document-renewal-desk) then unzip it)
- From your command line, change your current directory to the directory containing this sample (`document-renewal-desk`, located under `samples`)
- In the command line run:
  - `npm install`
  - `npm run build`
- Upload `sharepoint/solution/document-renewal-desk.sppkg` to the tenant App Catalog, keep **Enable this app and add it to all sites** selected, and select **Enable app**.
- Select the app in the App Catalog, then select **Add to Teams** to publish the agent. Do not upload `teams/document-renewal-desk.zip` manually, because it contains a tenant URL token that SharePoint resolves during deployment.
- In Microsoft 365 Copilot, add the **Document Renewal Desk** agent and select **What is due** to see the sample data.
- To use your own documents, run the Document Expiry & Renewal Tracker skill on a library, then ask the agent: `Load the live expiry report from SharePoint (useMock=false)`.

To debug, run `npm run start` and open `https://{tenantDomain}/_layouts/15/copilotworkbench.aspx`.

## Features

The Document Expiry & Renewal Tracker skill finds expiry, renewal, and cancel-by dates and saves a report. Document Renewal Desk turns that report into a to-do list, so each date gets an owner and a decision before it passes.

- **Inline card:** counts per urgency band, how many documents due within 90 days are still undecided, and the most urgent one with its evidence.
- **Full-screen desk:** a document list sorted by urgency and date that you can filter by band, search by name or type, and narrow to undecided documents. The detail pane shows the key date with days left or overdue, the expiry or renewal date, notice period, auto-renewal, date source, confidence, and the evidence sentence. Documents marked Review needed list every date found and where it appears.
- **Urgency from today's date:** bands are worked out when the desk opens, using the same exclusive bands as the skill (Overdue, Due in 30, 60, or 90 days, Later, Needs attention), so an older report still shows what is due now.
- **Decisions:** **Renewed**, **Will renew**, **Will cancel**, **Not needed**, or **Needs review**, with an owner and an optional note. Each decision is saved as an item in the **Renewal Desk Actions** list, and the decision history is shown per document.
- **Copilot follow-ups:** **Draft reminder** asks Copilot to write a reminder to the owner with the date, notice period, and decision, and **Summarize in chat** posts a summary of everything that is not Later.
- **Read-only on documents:** the desk never changes documents or dates. It only reads the report and writes to the actions list.

This sample illustrates the following concepts:

- An SPFx Copilot UX component with `inline` and `fullscreen` display modes, following the host light and dark themes
- Tool parameters defined with a Zod schema (`band`, `search`, `siteUrl`, `libraryPath`, `reportPath`, `useMock`) that Copilot fills from the user's request
- Reading a file and writing list items with `SPHttpClient`, including creating a list and its columns on first use
- Sending follow-up prompts to Copilot from inside the component with `copilotBridge.sendFollowUpMessageAsync`
- A mock-first data service that can be swapped for live SharePoint data at run time

### Tool parameters

| Parameter | Description |
| --------- | ----------- |
| `band` | `Overdue`, `Due in 30 days`, `Due in 60 days`, `Due in 90 days`, `Later`, or `Needs attention`. Shows only documents in that band. |
| `search` | Text to search for in document names and types, such as `insurance`. |
| `useMock` | `false` loads the live report from SharePoint. The default is sample data. |
| `siteUrl` | The site that holds the report and the actions list. The default is the current site. |
| `libraryPath` | The site-relative library path that contains `Expiry Reports`. The default is `Shared Documents`. |
| `reportPath` | A specific JSON report to load instead of the newest one. |

### JSON report format

The Document Expiry & Renewal Tracker skill can save this file next to its HTML report. You can also produce it from any other process. Dates use the `YYYY-MM-DD` format.

```json
{
  "library": "Shared Documents/Supplier Agreements",
  "generated": "2026-12-04T10:30:00Z",
  "windowDays": 90,
  "documentsRead": 38,
  "reportUrl": "https://contoso.sharepoint.com/sites/legal/Shared%20Documents/Expiry%20Reports/Expiry-Renewal-Report-2026-12-04-1030.html",
  "documents": [
    {
      "id": "contoso-facilities-services-agreement",
      "name": "Contoso Facilities Services Agreement.docx",
      "url": "https://...",
      "type": "Contract",
      "status": "Dated",
      "keyDate": "2026-12-31",
      "dateType": "Cancel-by",
      "expiryOrRenewalDate": "2027-03-31",
      "noticePeriod": "90 days",
      "autoRenews": "Yes",
      "source": "Calculated",
      "confidence": "Medium",
      "evidence": "..."
    },
    {
      "id": "litware-maintenance-agreement",
      "name": "Litware Maintenance Agreement.docx",
      "type": "Contract",
      "status": "Review needed",
      "reason": "Multiple dates found: the original term and an amendment give different end dates.",
      "datesFound": [
        { "date": "2026-12-24", "location": "Clause 3.1 Term" },
        { "date": "2027-12-24", "location": "Amendment 1, paragraph 2" }
      ]
    }
  ]
}
```

`status` is `Dated`, `No date found`, `Unreadable`, or `Review needed`. Only `Dated` documents need `keyDate`; the others go to **Needs attention** with their `reason`.

### Renewal Desk Actions list

| Column | Type | Content |
| ------ | ---- | ------- |
| Title | Text | The decision and document, for example `Will cancel: Contoso Facilities Services Agreement.docx` |
| DocumentId | Text | The document `id` from the report |
| DocumentName | Text | The document name |
| KeyDate | Text | The key date from the report |
| Decision | Text | `Renewed`, `Will renew`, `Will cancel`, `Not needed`, or `Needs review` |
| RenewalOwner | Text | Who handles the renewal |
| DecisionNote | Multiple lines of text | The owner's note |
| TaskStatus | Choice | `Open` or `Done`. **Renewed** and **Not needed** are saved as `Done`. |

## Help

We do not support samples, but this community is always willing to help, and we want to improve these samples. We use GitHub to track issues, which makes it easy for community members to volunteer their time and help resolve issues.

You can try looking at [issues related to this sample](https://github.com/pnp/spfx-copilot-components/issues?q=label%3A%22sample%3A%20document-renewal-desk%22) to see if anybody else is having the same issues.

If you encounter any issues using this sample, [create a new issue](https://github.com/pnp/spfx-copilot-components/issues/new).

## Disclaimer

**THIS CODE IS PROVIDED _AS IS_ WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING ANY IMPLIED WARRANTIES OF FITNESS FOR A PARTICULAR PURPOSE, MERCHANTABILITY, OR NON-INFRINGEMENT.**

<img src="https://m365-visitor-stats.azurewebsites.net/spfx-copilot-components/samples/document-renewal-desk" />
