/**
 * Module 02 — the pieces every stage is built from.
 *
 * Both runs draw on the same small set: a stage frame, a board of systems, a
 * map of what the attacker can reach, a card of evidence, a staff message feed,
 * a list of choices and a timeline. Keeping the set small is what makes the
 * second run feel like a replay of the first rather than a different app.
 */

import type { ReactNode } from 'react';

import { Icon } from '../../components/icons/Icon';
import { StageFigure, StagePlaceholder } from '../../components/StageFigure';
import { useActionFocus } from '../../components/ui/useActionFocus';
import type { IconName } from '../../engine/types';
import type {
  SceneImageSlot,
  StaffMessage,
  SystemDef,
  SystemStatus,
  TimelineEntry,
} from './content';
import { ACCESS_LABEL, RECOVERY_LABEL, type IncidentMetrics } from './outcome.ts';
import {
  QUALITY_LABEL,
  type DecisionFeedback,
  type DecisionQuality,
  type GoodPractice,
} from './run2.ts';

/* ── Scene illustration ───────────────────────────────────────────────────── */

/**
 * The picture beside a scene, or the frame it will occupy.
 *
 * Both cases go through Module 01's own figure components, so an illustration
 * here behaves exactly as one does over there — same frame, same radius, same
 * full-size view, same placeholder treatment — and there is only ever one way
 * artwork is handled in this product.
 */
export function SceneImage({ slot }: { slot: SceneImageSlot }) {
  if (slot.media) return <StageFigure media={slot.media} showNote={false} className="m2-figure" />;

  return (
    <StagePlaceholder
      placeholder={{
        label: slot.label,
        icon: slot.icon,
        width: slot.width,
        height: slot.height,
      }}
      className="m2-figure"
    />
  );
}

/* ── Stage frame ──────────────────────────────────────────────────────────── */

export interface StageAction {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}

interface StageFrameProps {
  /** Fictional simulation time, e.g. "08:51". */
  time?: string;
  /** Small label above the heading, e.g. "MONDAY" or "THE INCIDENT". */
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
  /**
   * An action *inside* the incident — Inspect, Begin Recovery, Refresh. Moving
   * between scenes is the transport's job, so a scene never carries a button
   * that only means "next".
   */
  action?: StageAction;
  secondary?: StageAction;
  /** One quiet line under the action, usually what is still required here. */
  hint?: string;
  /** Focus target key — moves focus to the action when the stage changes. */
  focusKey?: string;
  /** Widens the body for boards and maps that need the room. */
  wide?: boolean;
  /** The scene's illustration, or the frame reserved for it. */
  image?: SceneImageSlot;
}

export function StageFrame({
  time,
  eyebrow,
  title,
  lead,
  children,
  action,
  secondary,
  hint,
  focusKey,
  wide = false,
  image,
}: StageFrameProps) {
  const actionRef = useActionFocus(focusKey ?? title);

  return (
    <section
      className={[
        'm2-stage',
        wide ? 'm2-stage--wide' : '',
        image ? 'm2-stage--illustrated' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <header className="m2-stage__head">
        {(time || eyebrow) && (
          <p className="m2-stage__meta">
            {time && <span className="m2-clock">{time}</span>}
            {eyebrow && <span className="m2-stage__eyebrow">{eyebrow}</span>}
          </p>
        )}
        <h1 className="m2-stage__title">{title}</h1>
        {lead && <p className="m2-stage__lead">{lead}</p>}
      </header>

      {image ? (
        /* Words and interface on the left, the picture on the right — the same
           two-column shape Module 01 uses for its illustrated stages. */
        <div className="m2-stage__body m2-stage__body--split">
          <div className="m2-stage__col">{children}</div>
          <SceneImage slot={image} />
        </div>
      ) : (
        children && <div className="m2-stage__body">{children}</div>
      )}

      {/*
        The hint carries the instruction on stages that withhold the action
        until the learner has looked at something, so the footer has to render
        for a hint alone — otherwise the one stage that needs telling what to do
        is the one stage that says nothing.
      */}
      {(action || secondary || hint) && (
        <footer className="m2-stage__foot">
          <div className="m2-stage__actions">
            {secondary && (
              <button
                className="btn btn--secondary"
                onClick={secondary.onClick}
                disabled={secondary.disabled}
              >
                {secondary.label}
              </button>
            )}
            {action && (
              <button
                ref={actionRef}
                className={`btn btn--${action.variant ?? 'primary'}`}
                onClick={action.onClick}
                disabled={action.disabled}
              >
                {action.label}
                <Icon name="arrow-right" size={17} />
              </button>
            )}
          </div>
          {hint && <p className="m2-stage__hint">{hint}</p>}
        </footer>
      )}
    </section>
  );
}

/* ── System board ─────────────────────────────────────────────────────────── */

const STATUS_LABEL: Record<SystemStatus, string> = {
  operational: 'Available',
  degraded: 'Problems reported',
  unavailable: 'Unavailable',
  isolated: 'Isolated',
  protected: 'Protected',
  restricted: 'Restricted',
  affected: 'Affected',
};

const STATUS_ICON: Record<SystemStatus, IconName> = {
  operational: 'check',
  degraded: 'alert',
  unavailable: 'cross',
  isolated: 'shield',
  protected: 'lock',
  restricted: 'lock',
  affected: 'alert',
};

interface SystemBoardProps {
  systems: SystemDef[];
  status: Record<string, SystemStatus>;
  /** Extra line under a system: what it is for, or why it held. */
  notes?: Record<string, string>;
  /** The opening overview, which lays out three across rather than filling. */
  overview?: boolean;
}

/**
 * A read-only picture of the organisation's systems.
 *
 * Deliberately not interactive. Nothing here is a decision, so nothing here is
 * a control: a tile that has to be clicked to give up its one line of
 * explanation only adds a step and moves the layout when it opens.
 */
export function SystemBoard({ systems, status, notes, overview = false }: SystemBoardProps) {
  return (
    <ul className={`m2-board${overview ? ' m2-board--overview' : ''}`}>
      {systems.map((system) => {
        const state = status[system.id] ?? 'operational';

        return (
          <li className={`m2-board__item m2-board__item--${state}`} key={system.id}>
            <div className="m2-board__tile">
              <span className="m2-board__icon" aria-hidden="true">
                <Icon name={system.icon} size={18} />
              </span>
              <span className="m2-board__label">{system.label}</span>
              {/*
                Keyed by the status itself, so a system changing state remounts
                this pill and replays its transition. That is what makes the
                status board escalate visibly rather than simply being different
                the next time the learner looks at it.
              */}
              <span key={state} className={`m2-board__status m2-board__status--${state}`}>
                <Icon name={STATUS_ICON[state]} size={11} />
                {STATUS_LABEL[state]}
              </span>
              {notes?.[system.id] && <span className="m2-board__note">{notes[system.id]}</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ── Access map ───────────────────────────────────────────────────────────── */

export type AccessState = 'idle' | 'next' | 'reached' | 'restricted';

export interface AccessNodeView {
  id: string;
  label: string;
  icon: IconName;
  time: string;
  state: AccessState;
}

interface AccessMapProps {
  nodes: AccessNodeView[];
  /** Omitted for a passive map; supplied when the learner inspects nodes. */
  onSelect?: (id: string) => void;
  selectedId: string | null;
  /** True when a node in `next` state is the one to click. */
  prompt?: string;
  /** The guided exploration variant exposes only the next stop. */
  guided?: boolean;
}

const ACCESS_STATUS: Record<AccessState, string> = {
  idle: 'Not reached',
  next: 'Next',
  reached: 'Reached',
  restricted: 'Restricted',
};

export function AccessMap({ nodes, onSelect, selectedId, prompt, guided = false }: AccessMapProps) {
  return (
    <div className="m2-map">
      {prompt && <p className="m2-map__prompt">{prompt}</p>}
      <ol className="m2-map__track">
        {nodes.map((node, i) => {
          const className = [
            'm2-node',
            `m2-node--${node.state}`,
            selectedId === node.id ? 'is-selected' : '',
            onSelect ? '' : 'm2-node--static',
          ]
            .filter(Boolean)
            .join(' ');

          const body = (
            <>
              <span className="m2-node__icon" aria-hidden="true">
                <Icon name={node.icon} size={19} />
              </span>
              <span className="m2-node__label">{node.label}</span>
              <span className="m2-node__state">
                {node.state === 'restricted' && <Icon name="lock" size={10} />}
                {node.state === 'reached' && <Icon name="cross" size={10} />}
                {ACCESS_STATUS[node.state]}
                {node.state === 'reached' && node.time !== '—' ? ` · ${node.time}` : ''}
              </span>
              {/* A node that can be opened says so, rather than leaving it to be found. */}
              {onSelect && (guided ? node.state === 'next' : node.state !== 'idle') && (
                <span className="m2-node__action">
                  {guided ? 'Follow →' : selectedId === node.id ? 'Showing' : 'View'}
                  {!guided && <Icon name={selectedId === node.id ? 'check' : 'arrow-right'} size={11} />}
                </span>
              )}
            </>
          );

          return (
            <li className="m2-map__slot" key={node.id}>
              {i > 0 && (
                <span
                  className={`m2-map__link m2-map__link--${
                    node.state === 'reached' ? 'travelled' : node.state === 'restricted' ? 'stopped' : 'idle'
                  }`}
                  aria-hidden="true"
                />
              )}
              {onSelect ? (
                <button
                  type="button"
                  className={className}
                  onClick={() => onSelect(node.id)}
                  disabled={guided ? node.state !== 'next' : node.state === 'idle'}
                  aria-pressed={selectedId === node.id}
                >
                  {body}
                </button>
              ) : (
                /* Drawn, not offered: the narration is what moves this along. */
                <div className={className} aria-current={selectedId === node.id ? 'step' : undefined}>
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ── Evidence ─────────────────────────────────────────────────────────────── */

export interface EvidenceRow {
  label: string;
  value: string;
  flag?: 'unusual';
}

interface EvidenceCardProps {
  title: string;
  rows: EvidenceRow[];
  note?: string;
  tone?: 'watch' | 'bad' | 'good';
}

export function EvidenceCard({ title, rows, note, tone = 'watch' }: EvidenceCardProps) {
  return (
    <div className={`m2-evidence m2-evidence--${tone}`}>
      <p className="m2-evidence__title">
        <Icon name="search" size={14} />
        {title}
      </p>
      <dl className="m2-evidence__rows">
        {rows.map((row) => (
          <div className="m2-evidence__row" key={row.label}>
            <dt>{row.label}</dt>
            <dd className={row.flag === 'unusual' ? 'is-unusual' : undefined}>
              {row.value}
              {row.flag === 'unusual' && <span className="m2-flag">Unusual</span>}
            </dd>
          </div>
        ))}
      </dl>
      {note && <p className="m2-evidence__note">{note}</p>}
    </div>
  );
}

/** A short finding revealed by clicking something on a map or a board. */
export function FindingCard({
  title,
  lines,
  note,
  tone = 'bad',
}: {
  title: string;
  lines: string[];
  note?: string;
  tone?: 'bad' | 'good' | 'watch';
}) {
  return (
    <div className={`m2-finding m2-finding--${tone}`}>
      <p className="m2-finding__title">{title}</p>
      <ul className="m2-finding__lines">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {note && <p className="m2-finding__note">{note}</p>}
    </div>
  );
}

/* ── Staff messages ───────────────────────────────────────────────────────── */

export function ChatFeed({
  messages,
  revealed,
  channel,
}: {
  messages: StaffMessage[];
  revealed: number;
  /** The name of the channel the messages are appearing in. */
  channel?: string;
}) {
  return (
    <div className="m2-chat">
      {channel && (
        <p className="m2-chat__channel">
          <Icon name="message" size={13} />
          {channel}
        </p>
      )}
      <ul className="m2-chat__list">
        {messages.slice(0, revealed).map((message) => (
          <li className={`m2-msg m2-msg--${message.tone ?? 'normal'}`} key={message.id}>
            <span className="m2-msg__who">
              <span className="m2-msg__name">{message.author}</span>
              <span className="m2-msg__role">{message.role}</span>
              <span className="m2-msg__time">{message.time}</span>
            </span>
            <p className="m2-msg__text">{message.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Choices ──────────────────────────────────────────────────────────────── */

export interface ChoiceView {
  id: string;
  label: string;
  note?: string;
  icon?: IconName;
}

interface ChoiceListProps {
  choices: ChoiceView[];
  selected: string[];
  /**
   * Called with whatever the learner pressed. How many may be held at once is
   * the caller's rule — see `chooseOption` in `run2.ts` — because only the
   * caller knows whether a second choice replaces the first or joins it.
   */
  onToggle: (id: string) => void;
  /** Locks the list after the learner commits. */
  locked?: boolean;
  legend: string;
}

/**
 * The options for one decision, before it is committed.
 *
 * Nothing here is ever disabled for having chosen something else. A decision the
 * learner has not committed yet is a decision they are still allowed to change
 * their mind about, and an option greyed out because a different one is
 * highlighted reads as a broken control rather than as a rule.
 */
export function ChoiceList({ choices, selected, onToggle, locked = false, legend }: ChoiceListProps) {
  return (
    <fieldset className="m2-choices" disabled={locked}>
      <legend className="m2-choices__legend">{legend}</legend>
      <ul className="m2-choices__list">
        {choices.map((choice) => {
          const isSelected = selected.includes(choice.id);

          return (
            <li key={choice.id}>
              <button
                className={`m2-choice${isSelected ? ' is-selected' : ''}`}
                onClick={() => onToggle(choice.id)}
                disabled={locked}
                aria-pressed={isSelected}
              >
                <span className="m2-choice__mark" aria-hidden="true">
                  {isSelected ? <Icon name="check" size={13} /> : choice.icon ? <Icon name={choice.icon} size={14} /> : null}
                </span>
                <span className="m2-choice__copy">
                  <span className="m2-choice__label">{choice.label}</span>
                  {choice.note && <span className="m2-choice__note">{choice.note}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

/** What happened as a result of a decision. Never "correct" or "incorrect". */
export function ConsequenceCard({
  time,
  headline,
  detail,
  tone = 'watch',
}: {
  time?: string;
  headline: string;
  detail: string;
  tone?: 'watch' | 'good' | 'bad';
}) {
  return (
    <div className={`m2-consequence m2-consequence--${tone}`}>
      <p className="m2-consequence__head">
        {time && <span className="m2-clock m2-clock--sm">{time}</span>}
        {headline}
      </p>
      <p className="m2-consequence__detail">{detail}</p>
    </div>
  );
}

/* ── Timeline ─────────────────────────────────────────────────────────────── */

export function IncidentTimeline({
  entries,
  revealed,
  compact = false,
}: {
  entries: TimelineEntry[];
  /** Omit to show them all at once. */
  revealed?: number;
  compact?: boolean;
}) {
  const shown = revealed === undefined ? entries : entries.slice(0, revealed);

  return (
    <ol className={`m2-timeline${compact ? ' m2-timeline--compact' : ''}`}>
      {shown.map((entry) => (
        <li className={`m2-timeline__row m2-timeline__row--${entry.tone ?? 'neutral'}`} key={`${entry.time}-${entry.label}`}>
          <span className="m2-timeline__time">{entry.time}</span>
          <span className="m2-timeline__dot" aria-hidden="true" />
          <span className="m2-timeline__body">
            <span className="m2-timeline__label">{entry.label}</span>
            {entry.note && <span className="m2-timeline__note">{entry.note}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ── Measures ─────────────────────────────────────────────────────────────── */

export function MeasureGrid({
  measures,
}: {
  measures: { label: string; value: string; detail?: string; tone?: 'good' | 'watch' | 'bad' }[];
}) {
  return (
    <ul className="m2-measures">
      {measures.map((m) => (
        <li className={`m2-measure m2-measure--${m.tone ?? 'neutral'}`} key={m.label}>
          <span className="m2-measure__label">{m.label}</span>
          <span className="m2-measure__value">{m.value}</span>
          {m.detail && <span className="m2-measure__detail">{m.detail}</span>}
        </li>
      ))}
    </ul>
  );
}

/* ── The live incident ────────────────────────────────────────────────────── */

/**
 * Where the incident stands, and what the last decision changed about it.
 *
 * The panel is given both the current figures and the ones from before the last
 * decision, and shows the difference itself. That is the whole point of it: the
 * learner should see the cost or the saving at the moment they cause it, not
 * discover it on a summary screen ten minutes later.
 */
export function IncidentStatus({
  metrics,
  previous,
}: {
  metrics: IncidentMetrics;
  previous?: IncidentMetrics | null;
}) {
  const readings: {
    label: string;
    value: string;
    was?: string;
    tone: 'good' | 'watch' | 'bad';
  }[] = [
    {
      label: 'Attacker access',
      value: ACCESS_LABEL[metrics.access],
      was: previous && previous.access !== metrics.access ? ACCESS_LABEL[previous.access] : undefined,
      tone: metrics.access === 'closed' ? 'good' : metrics.access === 'restricted' ? 'watch' : 'bad',
    },
    {
      label: 'Systems affected',
      value: `${metrics.systemsAffected} / ${metrics.systemsTotal}`,
      was:
        previous && previous.systemsAffected !== metrics.systemsAffected
          ? `${previous.systemsAffected} / ${previous.systemsTotal}`
          : undefined,
      tone: metrics.systemsAffected <= 2 ? 'good' : metrics.systemsAffected <= 3 ? 'watch' : 'bad',
    },
    {
      label: 'Data exposed',
      value: `${metrics.dataExposedGb} GB`,
      was:
        previous && previous.dataExposedGb !== metrics.dataExposedGb
          ? `${previous.dataExposedGb} GB`
          : undefined,
      tone: metrics.dataExposedGb <= 0.3 ? 'good' : metrics.dataExposedGb <= 1 ? 'watch' : 'bad',
    },
    {
      label: 'Time inside',
      value: metrics.dwellMinutes === null ? 'Ongoing' : `${metrics.dwellMinutes} mins`,
      was:
        previous && previous.dwellMinutes !== metrics.dwellMinutes && previous.dwellMinutes !== null
          ? `${previous.dwellMinutes} mins`
          : undefined,
      tone: metrics.dwellMinutes === null ? 'bad' : metrics.dwellMinutes <= 40 ? 'good' : 'watch',
    },
    {
      label: 'Recovery',
      value: RECOVERY_LABEL[metrics.recovery],
      was:
        previous && previous.recovery !== metrics.recovery
          ? RECOVERY_LABEL[previous.recovery]
          : undefined,
      tone: metrics.recovery === 'ready' ? 'good' : metrics.recovery === 'protected' ? 'watch' : 'bad',
    },
  ];

  return (
    <section className="m2-status" aria-label="Incident status">
      {readings.map((reading) => (
        <div className={`m2-status__cell m2-status__cell--${reading.tone}`} key={reading.label}>
          <span className="m2-status__label">{reading.label}</span>
          <span className="m2-status__value">
            {/* The previous figure is kept, not replaced — the change is the point. */}
            {reading.was && (
              <>
                <span className="m2-status__was">{reading.was}</span>
                <span className="m2-status__arrow" aria-hidden="true">
                  →
                </span>
              </>
            )}
            <span className={reading.was ? 'm2-status__now is-changed' : 'm2-status__now'}>
              {reading.value}
            </span>
          </span>
        </div>
      ))}
    </section>
  );
}

/* ── Decision feedback ────────────────────────────────────────────────────── */

const QUALITY_ICON: Record<DecisionQuality, IconName> = {
  strong: 'shield-check',
  reasonable: 'sliders',
  risky: 'alert',
};

/**
 * What a committed decision was worth.
 *
 * Never "correct" or "incorrect": the three categories are about the quality of
 * a judgement made on partial information. The label is always paired with an
 * icon and a written explanation, so nothing here depends on its colour.
 */
export function DecisionVerdict({ feedback }: { feedback: DecisionFeedback }) {
  return (
    <div className={`m2-verdict m2-verdict--${feedback.quality}`}>
      <p className="m2-verdict__badge">
        <Icon name={QUALITY_ICON[feedback.quality]} size={14} />
        {QUALITY_LABEL[feedback.quality]}
      </p>
      <p className="m2-verdict__headline">{feedback.headline}</p>
      <p className="m2-verdict__detail">{feedback.detail}</p>

      <div className="m2-verdict__split">
        <div className="m2-verdict__col">
          <p className="m2-verdict__col-title">What you gained</p>
          <ul className="m2-verdict__list">
            {feedback.gained.map((item) => (
              <li key={item}>
                <Icon name="check" size={12} />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="m2-verdict__col m2-verdict__col--cost">
          <p className="m2-verdict__col-title">Trade-off</p>
          <p className="m2-verdict__tradeoff">{feedback.tradeoff}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * The response this scenario would recommend, under a weaker outcome.
 *
 * Always *below* the learner's own consequence, never instead of it: they see
 * what their decision caused first, and then what the stronger response would
 * have been. It is deliberately quiet — an outline card rather than another
 * coloured verdict — so it reads as guidance rather than as a second judgement.
 */
export function GoodPracticeCard({ guidance }: { guidance: GoodPractice }) {
  return (
    <div className="m2-guidance">
      <p className="m2-guidance__badge">
        <Icon name="shield-check" size={14} />
        {guidance.heading}
      </p>
      <p className="m2-guidance__line">
        <span className="m2-guidance__key">Recommended action:</span> {guidance.action}
      </p>
      <p className="m2-guidance__line">
        <span className="m2-guidance__key">Why:</span> {guidance.why}
      </p>
      {guidance.points.length > 0 && (
        <ul className="m2-guidance__points">
          {guidance.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * A recommended sequence, drawn as a flow.
 *
 * The same vocabulary as the Attack Path Explorer's own track — an icon, a
 * label, a connector — turned vertical, because this is a sequence of decisions
 * rather than a route through an organisation.
 */
export function ResponseFlow({ steps }: { steps: { label: string; icon: IconName }[] }) {
  return (
    <ol className="m2-flow">
      {steps.map((step, i) => (
        <li className="m2-flow__step" key={step.label}>
          {i > 0 && (
            <span className="m2-flow__link" aria-hidden="true">
              ↓
            </span>
          )}
          <span className="m2-flow__node">
            <span className="m2-flow__icon" aria-hidden="true">
              <Icon name={step.icon} size={16} />
            </span>
            <span className="m2-flow__label">{step.label}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** A short teaching line. Used sparingly — the incident does most of the work. */
export function TeachingNote({ children, icon = 'info' }: { children: ReactNode; icon?: IconName }) {
  return (
    <p className="m2-teach">
      <Icon name={icon} size={15} />
      <span>{children}</span>
    </p>
  );
}
