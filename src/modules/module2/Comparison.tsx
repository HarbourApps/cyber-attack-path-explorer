/**
 * Module 02 — the closing two screens.
 *
 * `RunTwoOutcome` reads back what the learner's own decisions produced.
 * `Comparison` sets it beside the first run, because the measure of a control
 * is not whether the attack happened — it happened both times — but what the
 * attack was able to cost.
 *
 * Neither screen awards a mark. Every figure comes from `computeOutcome`, so
 * two different sets of decisions genuinely produce two different endings.
 */

import { Icon } from '../../components/icons/Icon';
import { IncidentTimeline, MeasureGrid, ResponseFlow, SceneImage, StageFrame } from './components';
import {
  FINAL_MESSAGE,
  FINAL_SUPPORT,
  GOOD_PRACTICE_PATH,
  GOOD_PRACTICE_PATH_NOTE,
  RUN1_TIMELINE,
  SCENE_IMAGES,
} from './content.ts';
import {
  comparisonRows,
  formatDays,
  formatDuration,
  run2Timeline,
  RUN1_FACTS,
  type Module2Decisions,
  type Module2Outcome,
} from './outcome.ts';

/* ── The managed incident, summed up ──────────────────────────────────────── */

export function RunTwoOutcome({
  outcome,
  canContinue,
  onContinue,
}: {
  outcome: Module2Outcome;
  canContinue: boolean;
  onContinue: () => void;
}) {
  return (
    <StageFrame
      eyebrow="How it ended"
      title="Meadowbank is back at work"
      lead="The attacker got in, took something and caused disruption. Here is what that came to."
      action={{ label: 'Continue →', onClick: onContinue, disabled: !canContinue }}
      hint={canContinue ? undefined : 'Finish listening before continuing.'}
      wide
    >
      <MeasureGrid
        measures={[
          {
            label: 'Detected',
            value: outcome.detectedAt,
            detail: `${formatDuration(outcome.detectionDelayMinutes)} after the attacker got in`,
            tone: 'good',
          },
          {
            label: 'Attacker access closed',
            value: outcome.containedAt,
            detail: `${formatDuration(outcome.dwellMinutes)} inside`,
            tone: 'good',
          },
          {
            label: 'Systems affected',
            value: `${outcome.systemsAffected} of ${outcome.systemsTotal}`,
            detail: outcome.containment,
            tone: outcome.systemsAffected <= 2 ? 'good' : 'watch',
          },
          {
            label: 'Data exposed',
            value: `${outcome.dataExposedGb} GB`,
            detail: 'Copied out before containment',
            tone: outcome.dataExposedGb <= 0.6 ? 'good' : 'watch',
          },
          {
            label: 'Incident response',
            value: outcome.response,
            detail: 'Based on what you prioritised',
            tone: 'good',
          },
          {
            label: 'Recovery readiness',
            value: outcome.recoveryReadiness,
            detail: 'Backups separated and previously tested',
            tone: 'good',
          },
          {
            label: 'Operational disruption',
            value: formatDays(outcome.disruptionDays),
            detail: `Critical services down around ${formatDays(outcome.criticalDownDays)}`,
            tone: outcome.disruptionDays <= 4 ? 'good' : 'watch',
          },
        ]}
      />
      {/*
        The measures keep the full width; the picture sits beside the closing
        caveat. It is the same comms room as "At least we've got backups",
        working the same problem from a plan instead of from memory.
      */}
      <div className="m2-split">
        <p className="m2-quiet">
          Data still left the organisation, so the obligations that follow — telling the people
          affected, and considering whether the incident must be reported — still apply. A smaller
          incident is not no incident.
        </p>
        <SceneImage slot={SCENE_IMAGES.outcome} />
      </div>
    </StageFrame>
  );
}

/* ── Side by side ─────────────────────────────────────────────────────────── */

interface ComparisonProps {
  outcome: Module2Outcome;
  decisions: Module2Decisions;
  onReplay: () => void;
  onExit: () => void;
}

export function Comparison({ outcome, decisions, onReplay, onExit }: ComparisonProps) {
  const rows = comparisonRows(outcome);

  return (
    <div className="m2-final">
      <header className="m2-final__head">
        <p className="m2-final__eyebrow">The same attacker, on the same Monday</p>
        <h1 className="m2-final__title">Same attack. Different outcome.</h1>
        {/* Nothing below should be news: these are the figures the status panel
            moved while the learner was deciding. This screen totals them up. */}
        <p className="m2-final__sub">
          Every figure on the right is one you watched change during the incident.
        </p>
      </header>

      <div className="m2-tracks">
        <section className="m2-track m2-track--bad">
          <h2 className="m2-track__name">
            <Icon name="cross" size={14} />
            Unprepared
          </h2>
          <IncidentTimeline entries={RUN1_TIMELINE} compact />
          <p className="m2-track__foot">
            Nothing interrupted the attack between 08:51 and 10:31.
          </p>
        </section>

        <section className="m2-track m2-track--good">
          <h2 className="m2-track__name">
            <Icon name="shield-check" size={14} />
            Prepared — with your decisions
          </h2>
          <IncidentTimeline entries={run2Timeline(outcome, decisions.detection)} compact />
          <p className="m2-track__foot">
            The outcome diverged at {outcome.detectedAt}, when somebody was watching.
          </p>
        </section>
      </div>

      <table className="m2-compare">
        <caption className="m2-compare__caption">Measured against the first run</caption>
        <thead>
          <tr>
            <th scope="col">Measure</th>
            <th scope="col">Unprepared</th>
            <th scope="col">Prepared</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.measure}>
              <th scope="row">{row.measure}</th>
              <td className="m2-compare__bad">{row.run1}</td>
              <td className="m2-compare__good">{row.run2}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/*
        Two sections, deliberately not merged. The first is the learner's own
        run and says only what their decisions actually caused; the second is
        the response model this module teaches, and is the same whatever they
        chose. Experiential consequence and explicit guidance are different
        things, and a learner leaving with only one of them is short-changed.
      */}
      <section className="m2-because">
        <p className="m2-because__eyebrow">What happened in your run</p>
        <h2 className="m2-because__title">How your decisions affected the outcome</h2>
        <ul className="m2-because__list">
          {outcome.notes.map((note) => (
            <li key={note}>
              <Icon name="arrow-right" size={13} />
              {note}
            </li>
          ))}
        </ul>
      </section>

      <section className="m2-model">
        <p className="m2-model__eyebrow">The preferred response model for this scenario</p>
        <h2 className="m2-model__title">Good-practice response path</h2>
        <ResponseFlow steps={GOOD_PRACTICE_PATH} />
        <p className="m2-model__note">{GOOD_PRACTICE_PATH_NOTE}</p>
      </section>

      <section className="m2-lesson">
        <span className="m2-lesson__icon" aria-hidden="true">
          <Icon name="shield-check" size={20} />
        </span>
        <div>
          <h2 className="m2-lesson__message">{FINAL_MESSAGE}</h2>
          <p className="m2-lesson__support">{FINAL_SUPPORT}</p>
        </div>
      </section>

      <div className="m2-final__close">
        <p className="m2-final__done">
          <Icon name="check" size={13} />
          Module complete — {formatDays(RUN1_FACTS.disruptionDays)} of disruption reduced to{' '}
          {formatDays(outcome.disruptionDays)}
        </p>
        <div className="m2-final__actions">
          <button className="btn btn--secondary btn--sm" onClick={onReplay}>
            <Icon name="restart" size={15} />
            Replay module
          </button>
          <button className="btn btn--primary btn--sm" onClick={onExit}>
            Return to module library
            <Icon name="arrow-right" size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
