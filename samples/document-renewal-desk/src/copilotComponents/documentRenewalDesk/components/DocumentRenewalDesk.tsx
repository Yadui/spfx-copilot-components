import * as React from 'react';
import {
  Badge,
  Button,
  Field,
  FluentProvider,
  IdPrefixProvider,
  Input,
  Link,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Spinner,
  Switch,
  Text,
  Textarea,
  ToggleButton,
  makeStyles,
  mergeClasses,
  tokens,
  webDarkTheme,
  webLightTheme
} from '@fluentui/react-components';
import {
  ArrowExpand20Regular,
  CalendarClock20Regular,
  CheckmarkCircle16Filled,
  ChatSparkle20Regular,
  Open16Regular,
  Search20Regular
} from '@fluentui/react-icons';

import type { IRenewalAction, IRenewalDocument, IRenewalReport, TBand, TDecision } from '../models/IRenewal';
import { BAND_ORDER, bandFor, daysUntil } from '../models/bands';
import type { IDocumentRenewalDeskProps, IDocumentRenewalDeskStrings } from './IDocumentRenewalDeskProps';

type TBadgeColor = 'danger' | 'severe' | 'warning' | 'informative' | 'subtle' | 'important';

const BAND_COLOR: Record<TBand, TBadgeColor> = {
  'Overdue': 'danger',
  'Due in 30 days': 'severe',
  'Due in 60 days': 'warning',
  'Due in 90 days': 'informative',
  'Later': 'subtle',
  'Needs attention': 'important'
};

const DECISIONS: TDecision[] = ['Renewed', 'Will renew', 'Will cancel', 'Not needed', 'Needs review'];

/** Bands that count as "due within 90 days" for the undecided count. */
const DUE_BANDS: TBand[] = ['Overdue', 'Due in 30 days', 'Due in 60 days', 'Due in 90 days'];

const useStyles = makeStyles({
  provider: {
    backgroundColor: 'transparent',
    height: '100%'
  },
  inline: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    padding: tokens.spacingHorizontalM
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap'
  },
  spread: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS
  },
  stats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
    gap: tokens.spacingHorizontalS
  },
  stat: {
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalS}`,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS
  },
  statValue: {
    fontSize: tokens.fontSizeBase500,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightBase500
  },
  muted: {
    color: tokens.colorNeutralForeground3
  },
  card: {
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingHorizontalS,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
    backgroundColor: tokens.colorNeutralBackground1
  },
  quote: {
    borderLeft: `3px solid ${tokens.colorNeutralStroke1}`,
    paddingLeft: tokens.spacingHorizontalS,
    fontStyle: 'italic'
  },
  facts: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: tokens.spacingHorizontalS
  },
  fact: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS
  },
  full: {
    display: 'grid',
    gridTemplateColumns: 'minmax(260px, 340px) 1fr',
    gridTemplateRows: 'auto 1fr',
    gap: tokens.spacingHorizontalM,
    height: '100%',
    boxSizing: 'border-box',
    padding: tokens.spacingHorizontalM,
    overflow: 'hidden'
  },
  header: {
    gridColumn: '1 / -1',
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    overflow: 'hidden',
    minHeight: 0
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
    overflowY: 'auto',
    minHeight: 0,
    paddingRight: tokens.spacingHorizontalXS
  },
  listItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: tokens.spacingVerticalXXS,
    textAlign: 'left',
    padding: tokens.spacingHorizontalS,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground1,
    cursor: 'pointer',
    color: tokens.colorNeutralForeground1,
    fontFamily: tokens.fontFamilyBase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover
    }
  },
  listItemSelected: {
    border: `1px solid ${tokens.colorBrandStroke1}`,
    backgroundColor: tokens.colorBrandBackground2,
    ':hover': {
      backgroundColor: tokens.colorBrandBackground2Hover
    }
  },
  detail: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    overflowY: 'auto',
    minHeight: 0,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingHorizontalM
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalS
  },
  noWrap: {
    flexShrink: 0,
    whiteSpace: 'nowrap'
  },
  history: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS
  }
});

const latestActionFor = (actions: IRenewalAction[], documentId: string): IRenewalAction | undefined =>
  actions
    .filter((action) => action.documentId === documentId)
    .sort((x, y) => (y.created || '').localeCompare(x.created || ''))[0];

const containsText = (value: string | undefined, query: string): boolean =>
  (value || '').toLowerCase().indexOf(query) !== -1;

const formatDate = (value: string | undefined): string => {
  if (!value) {
    return '';
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : new Date(value);
  return isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

const bandLabel = (band: TBand, strings: IDocumentRenewalDeskStrings): string => ({
  'Overdue': strings.OverdueLabel,
  'Due in 30 days': strings.Due30Label,
  'Due in 60 days': strings.Due60Label,
  'Due in 90 days': strings.Due90Label,
  'Later': strings.LaterLabel,
  'Needs attention': strings.AttentionLabel
})[band];

const daysText = (doc: IRenewalDocument, strings: IDocumentRenewalDeskStrings): string => {
  const days = doc.keyDate ? daysUntil(doc.keyDate) : undefined;
  if (days === undefined) {
    return '';
  }
  if (days === 0) {
    return strings.DueTodayLabel;
  }
  return days > 0 ? `${days} ${strings.DaysLeftLabel}` : `${-days} ${strings.DaysOverdueLabel}`;
};

interface IFactProps {
  label: string;
  value?: string;
}

const Fact: React.FC<IFactProps> = ({ label, value }) => {
  const styles = useStyles();
  if (!value) {
    return null;
  }
  return (
    <div className={styles.fact}>
      <Text size={200} className={styles.muted}>{label}</Text>
      <Text>{value}</Text>
    </div>
  );
};

const DocumentRenewalDesk: React.FC<IDocumentRenewalDeskProps> = (props) => {
  const { dataService, hostContext, strings } = props;
  const styles = useStyles();
  const isFullscreen = hostContext.displayMode === 'fullscreen';
  const theme = hostContext.theme === 'dark' ? webDarkTheme : webLightTheme;

  const [report, setReport] = React.useState<IRenewalReport | undefined>();
  const [actions, setActions] = React.useState<IRenewalAction[]>([]);
  const [error, setError] = React.useState<string | undefined>();
  const [loading, setLoading] = React.useState<boolean>(true);

  const [search, setSearch] = React.useState<string>(props.search || '');
  const [band, setBand] = React.useState<TBand | undefined>(props.band);
  const [showDecided, setShowDecided] = React.useState<boolean>(true);
  const [selectedId, setSelectedId] = React.useState<string | undefined>();
  const [owner, setOwner] = React.useState<string>('');
  const [note, setNote] = React.useState<string>('');
  const [saving, setSaving] = React.useState<boolean>(false);
  const [saveMessage, setSaveMessage] = React.useState<string | undefined>();
  const [saveError, setSaveError] = React.useState<string | undefined>();

  React.useEffect(() => {
    let cancelled = false;
    const load = async (): Promise<void> => {
      setLoading(true);
      setError(undefined);
      try {
        const [loadedReport, loadedActions] = await Promise.all([dataService.getReport(), dataService.getActions()]);
        if (!cancelled) {
          setReport(loadedReport);
          setActions(loadedActions);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : String(loadError));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    load().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [dataService]);

  const sorted = React.useMemo<IRenewalDocument[]>(() =>
    [...(report?.documents || [])].sort((x, y) =>
      BAND_ORDER.indexOf(bandFor(x)) - BAND_ORDER.indexOf(bandFor(y)) ||
      (x.keyDate || '').localeCompare(y.keyDate || '') ||
      x.name.localeCompare(y.name)),
  [report]);

  const filtered = React.useMemo<IRenewalDocument[]>(() => {
    const query = search.trim().toLowerCase();
    return sorted.filter((doc) => {
      if (band && bandFor(doc) !== band) {
        return false;
      }
      if (!showDecided && latestActionFor(actions, doc.id)) {
        return false;
      }
      return !query || containsText(doc.name, query) || containsText(doc.type, query);
    });
  }, [sorted, search, band, showDecided, actions]);

  const selected = filtered.find((doc) => doc.id === selectedId) || filtered[0];
  const counts = BAND_ORDER.reduce<Record<TBand, number>>((acc, item) => {
    acc[item] = sorted.filter((doc) => bandFor(doc) === item).length;
    return acc;
  }, {} as Record<TBand, number>);
  const openDue = sorted.filter((doc) => DUE_BANDS.indexOf(bandFor(doc)) !== -1 && !latestActionFor(actions, doc.id));
  const decidedCount = sorted.filter((doc) => latestActionFor(actions, doc.id)).length;

  React.useEffect(() => {
    setOwner(selected ? latestActionFor(actions, selected.id)?.owner || '' : '');
    setNote('');
    setSaveMessage(undefined);
    setSaveError(undefined);
    // Only reset the form when a different document is selected.
  }, [selected?.id]);

  const decide = async (doc: IRenewalDocument, decision: TDecision): Promise<void> => {
    setSaving(true);
    setSaveMessage(undefined);
    setSaveError(undefined);
    try {
      const action = await dataService.saveDecision(doc, decision, owner.trim(), note.trim());
      setActions((current) => [action, ...current]);
      setNote('');
      setSaveMessage(`${dataService.isLive ? strings.SavedLabel : strings.SampleSavedLabel}.`);
    } catch (decisionError) {
      setSaveError(decisionError instanceof Error ? decisionError.message : String(decisionError));
    } finally {
      setSaving(false);
    }
  };

  const draftReminder = (doc: IRenewalDocument): void => {
    const action = latestActionFor(actions, doc.id);
    const who = action?.owner || owner.trim() || 'the document owner';
    props.onSendFollowUp(
      `Draft a short, polite reminder to ${who} about "${doc.name}" (${doc.type}). ` +
      (doc.keyDate ? `The ${(doc.dateType || 'key').toLowerCase()} date is ${doc.keyDate} (${daysText(doc, strings)}). ` : '') +
      (doc.noticePeriod && doc.noticePeriod !== 'Not stated' ? `The notice period is ${doc.noticePeriod}. ` : '') +
      (doc.autoRenews === 'Yes' ? 'The document renews automatically. ' : '') +
      (action ? `The decision recorded was: ${action.decision}${action.note ? ` (${action.note})` : ''}. ` : '') +
      'Ask them to confirm the next step and to check the date against the document. Do not give legal advice.'
    ).catch(() => undefined);
  };

  const summarize = (): void => {
    const lines = sorted
      .filter((doc) => bandFor(doc) !== 'Later')
      .map((doc) => {
        const action = latestActionFor(actions, doc.id);
        const when = doc.keyDate ? `${doc.dateType || 'Key date'} ${doc.keyDate}` : doc.status;
        const decision = action ? `${action.decision}${action.owner ? `, owner ${action.owner}` : ''}` : 'undecided';
        return `- ${doc.name} (${bandFor(doc)}, ${when}): ${decision}`;
      });
    props.onSendFollowUp(`Summarize these upcoming renewals and expiries for the owners, most urgent first:\n${lines.join('\n')}`)
      .catch(() => undefined);
  };

  const wrap = (content: React.ReactNode): React.ReactElement => (
    <IdPrefixProvider value="document-renewal-desk-">
      <FluentProvider theme={theme} targetDocument={props.targetDocument} className={styles.provider}>
        {content}
      </FluentProvider>
    </IdPrefixProvider>
  );

  if (loading) {
    return wrap(<div className={styles.inline}><Spinner size="small" label={strings.LoadingLabel} /></div>);
  }

  if (error || !report) {
    return wrap(
      <div className={styles.inline}>
        <MessageBar intent="error">
          <MessageBarBody>
            <MessageBarTitle>{strings.ErrorTitle}</MessageBarTitle>
            {error}
          </MessageBarBody>
        </MessageBar>
      </div>
    );
  }

  const sourceBadge = (
    <Badge appearance="tint" color={dataService.isLive ? 'success' : 'subtle'}>
      {dataService.isLive ? strings.LiveDataLabel : strings.SampleDataLabel}
    </Badge>
  );

  const bandBadges = (
    <div className={styles.row}>
      {BAND_ORDER.filter((item) => counts[item] > 0).map((item) => (
        <Badge key={item} appearance="filled" color={BAND_COLOR[item]}>{counts[item]} {bandLabel(item, strings)}</Badge>
      ))}
    </div>
  );

  const dateSummary = (doc: IRenewalDocument): React.ReactNode => doc.keyDate
    ? <Text size={200}>{doc.dateType || strings.KeyDateLabel}: {formatDate(doc.keyDate)} · {daysText(doc, strings)}</Text>
    : <Text size={200} className={styles.muted}>{doc.status}</Text>;

  if (!isFullscreen) {
    const top = openDue[0];
    return wrap(
      <div className={styles.inline}>
        <div className={styles.spread}>
          <div className={styles.row}>
            <CalendarClock20Regular />
            <Text weight="semibold" size={400}>{strings.Title}</Text>
            {sourceBadge}
          </div>
          <Button appearance="primary" icon={<ArrowExpand20Regular />} onClick={() => { props.onRequestDisplayMode('fullscreen').catch(() => undefined); }}>
            {strings.ReviewAllLabel}
          </Button>
        </div>
        <Text size={200} className={styles.muted}>{report.library} · {formatDate(report.generated)}</Text>
        {sorted.length === 0
          ? <Text>{strings.NoDocumentsLabel}</Text>
          : <>
            {bandBadges}
            <div className={styles.stats}>
              <div className={styles.stat}><span className={styles.statValue}>{report.documentsRead}</span><Text size={200} className={styles.muted}>{strings.DocumentsReadLabel}</Text></div>
              <div className={styles.stat}><span className={styles.statValue}>{openDue.length}</span><Text size={200} className={styles.muted}>{strings.OpenLabel}</Text></div>
              <div className={styles.stat}><span className={styles.statValue}>{decidedCount}</span><Text size={200} className={styles.muted}>{strings.DecidedLabel}</Text></div>
            </div>
            {top && (
              <div className={styles.card}>
                <div className={styles.spread}>
                  <Text weight="semibold">{strings.MostUrgentLabel}: {top.name}</Text>
                  <Badge className={styles.noWrap} appearance="filled" color={BAND_COLOR[bandFor(top)]}>{bandLabel(bandFor(top), strings)}</Badge>
                </div>
                {dateSummary(top)}
                {top.evidence && <Text className={styles.quote}>&ldquo;{top.evidence}&rdquo;</Text>}
              </div>
            )}
          </>}
        {!dataService.isLive && <Text size={200} className={styles.muted}>{strings.SampleNotice}</Text>}
      </div>
    );
  }

  const selectedAction = selected ? latestActionFor(actions, selected.id) : undefined;
  const selectedHistory = selected ? actions.filter((action) => action.documentId === selected.id) : [];

  return wrap(
    <div className={styles.full}>
      <div className={styles.header}>
        <div className={styles.spread}>
          <div className={styles.row}>
            <CalendarClock20Regular />
            <Text weight="semibold" size={500}>{strings.Title}</Text>
            {sourceBadge}
            {bandBadges}
          </div>
          <div className={styles.row}>
            {report.reportUrl && (
              <Link href={report.reportUrl} target="_blank" rel="noreferrer">{strings.OpenReportLabel} <Open16Regular /></Link>
            )}
            <Button icon={<ChatSparkle20Regular />} onClick={summarize}>{strings.SummarizeLabel}</Button>
          </div>
        </div>
        <div className={styles.stats}>
          <div className={styles.stat}><span className={styles.statValue}>{report.documentsRead}</span><Text size={200} className={styles.muted}>{strings.DocumentsReadLabel}</Text></div>
          <div className={styles.stat}><span className={styles.statValue}>{counts.Overdue}</span><Text size={200} className={styles.muted}>{strings.OverdueLabel}</Text></div>
          <div className={styles.stat}><span className={styles.statValue}>{openDue.length}</span><Text size={200} className={styles.muted}>{strings.OpenLabel}</Text></div>
          <div className={styles.stat}><span className={styles.statValue}>{counts['Needs attention']}</span><Text size={200} className={styles.muted}>{strings.AttentionLabel}</Text></div>
          <div className={styles.stat}><span className={styles.statValue}>{decidedCount}</span><Text size={200} className={styles.muted}>{strings.DecidedLabel}</Text></div>
        </div>
        <Text size={200} className={styles.muted}>{report.library} · {formatDate(report.generated)} · {dataService.isLive ? strings.ReadOnlyNotice : strings.SampleReadOnlyNotice}</Text>
      </div>

      <div className={styles.sidebar}>
        <Input
          contentBefore={<Search20Regular />}
          placeholder={strings.SearchPlaceholder}
          value={search}
          onChange={(_, data) => setSearch(data.value)}
        />
        <div className={styles.row}>
          <ToggleButton size="small" checked={!band} onClick={() => setBand(undefined)}>{strings.AllBandsLabel}</ToggleButton>
          {BAND_ORDER.filter((item) => counts[item] > 0).map((item) => (
            <ToggleButton key={item} size="small" checked={band === item} onClick={() => setBand(item)}>{bandLabel(item, strings)}</ToggleButton>
          ))}
        </div>
        <Switch checked={showDecided} label={strings.ShowDecidedLabel} onChange={(_, data) => setShowDecided(data.checked)} />
        <div className={styles.list} role="listbox" aria-label={strings.Title}>
          {filtered.length === 0 && <Text className={styles.muted}>{sorted.length ? strings.NoMatchesLabel : strings.NoDocumentsLabel}</Text>}
          {filtered.map((doc) => {
            const action = latestActionFor(actions, doc.id);
            const isSelected = selected?.id === doc.id;
            const docBand = bandFor(doc);
            return (
              <button
                key={doc.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={mergeClasses(styles.listItem, isSelected && styles.listItemSelected)}
                onClick={() => setSelectedId(doc.id)}
              >
                <div className={styles.spread}>
                  <Text weight="semibold">{doc.name}</Text>
                  <Badge className={styles.noWrap} appearance="filled" color={BAND_COLOR[docBand]}>{bandLabel(docBand, strings)}</Badge>
                </div>
                {dateSummary(doc)}
                {action && (
                  <div className={styles.row}>
                    <CheckmarkCircle16Filled primaryFill={tokens.colorPaletteGreenForeground1} />
                    <Text size={200}>{action.decision}{action.owner ? ` · ${action.owner}` : ''}</Text>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.detail}>
        {selected ? <>
          <div className={styles.spread}>
            <div className={styles.row}>
              {selected.url
                ? <Link href={selected.url} target="_blank" rel="noreferrer"><Text weight="semibold" size={500}>{selected.name}</Text> <Open16Regular /></Link>
                : <Text weight="semibold" size={500}>{selected.name}</Text>}
            </div>
            <div className={styles.row}>
              <Badge appearance="outline">{selected.type}</Badge>
              <Badge appearance="filled" color={BAND_COLOR[bandFor(selected)]}>{bandLabel(bandFor(selected), strings)}</Badge>
            </div>
          </div>

          {selected.status === 'Dated' ? <>
            <div className={styles.facts}>
              <Fact label={selected.dateType || strings.KeyDateLabel} value={`${formatDate(selected.keyDate)} (${daysText(selected, strings)})`} />
              <Fact label={strings.ExpiryOrRenewalLabel} value={formatDate(selected.expiryOrRenewalDate)} />
              <Fact label={strings.NoticeLabel} value={selected.noticePeriod} />
              <Fact label={strings.AutoRenewsLabel} value={selected.autoRenews} />
              <Fact label={strings.SourceLabel} value={selected.source} />
              <Fact label={strings.ConfidenceLabel} value={selected.confidence} />
            </div>
            {selected.evidence && (
              <div className={styles.card}>
                <Text size={200} className={styles.muted}>{strings.EvidenceLabel}</Text>
                <Text className={styles.quote}>&ldquo;{selected.evidence}&rdquo;</Text>
              </div>
            )}
          </> : (
            <MessageBar intent="warning">
              <MessageBarBody>
                <MessageBarTitle>{selected.status}</MessageBarTitle>
                {selected.reason}
              </MessageBarBody>
            </MessageBar>
          )}
          {selected.datesFound && selected.datesFound.length > 0 && (
            <div className={styles.card}>
              <Text size={200} className={styles.muted}>{strings.DatesFoundLabel}</Text>
              {selected.datesFound.map((found, index) => (
                <Text key={index}>{formatDate(found.date)} · {found.location}</Text>
              ))}
            </div>
          )}
          <Text size={200} className={styles.muted}>{strings.CheckSourceNotice}</Text>

          <Field label={strings.OwnerLabel}>
            <Input value={owner} placeholder={strings.OwnerPlaceholder} onChange={(_, data) => setOwner(data.value)} />
          </Field>
          <Field label={strings.DecisionLabel}>
            <Textarea value={note} placeholder={strings.NotePlaceholder} onChange={(_, data) => setNote(data.value)} resize="vertical" />
          </Field>
          <div className={styles.actions}>
            {DECISIONS.map((decision, index) => (
              <Button
                key={decision}
                appearance={index < 3 ? 'primary' : 'secondary'}
                disabled={saving}
                onClick={() => { decide(selected, decision).catch(() => undefined); }}
              >
                {({
                  'Renewed': strings.RenewedButton,
                  'Will renew': strings.WillRenewButton,
                  'Will cancel': strings.WillCancelButton,
                  'Not needed': strings.NotNeededButton,
                  'Needs review': strings.NeedsReviewButton
                } as Record<TDecision, string>)[decision]}
              </Button>
            ))}
            <Button appearance="subtle" icon={<ChatSparkle20Regular />} onClick={() => draftReminder(selected)}>{strings.DraftReminderLabel}</Button>
          </div>
          {saving && <Spinner size="tiny" label={strings.SavingLabel} />}
          {saveMessage && <MessageBar intent="success"><MessageBarBody>{saveMessage}</MessageBarBody></MessageBar>}
          {saveError && <MessageBar intent="error"><MessageBarBody>{saveError}</MessageBarBody></MessageBar>}

          {selectedHistory.length > 0 && (
            <div className={styles.history}>
              {selectedHistory.map((action, index) => (
                <Text key={`${action.id ?? index}`} size={200} className={index === 0 ? undefined : styles.muted}>
                  <strong>{action.decision}</strong>
                  {action.owner ? ` · ${strings.OwnerSetLabel}: ${action.owner}` : ''}
                  {action.createdBy ? ` · ${strings.DecidedByLabel} ${action.createdBy}` : ''}
                  {action.created ? ` · ${formatDate(action.created)}` : ''}
                  {action.note ? ` · "${action.note}"` : ''}
                </Text>
              ))}
            </div>
          )}
          {!selectedAction && !dataService.isLive && <Text size={200} className={styles.muted}>{strings.SampleNotice}</Text>}
        </> : <Text className={styles.muted}>{strings.NoMatchesLabel}</Text>}
      </div>
    </div>
  );
};

export default DocumentRenewalDesk;
