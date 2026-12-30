/**
 * Module 02, part one — The Incident.
 *
 * The learner cannot defend Meadowbank here, so the run has to hold attention a
 * different way: everything is found rather than told. Alerts are opened,
 * systems are clicked, the attacker's route is followed one step at a time, and
 * the explanation arrives only after the consequence has been seen.
 *
 * Two rules this file follows:
 *
 * 1. Learner-owned scenes carry their own primary action. An inspection action
 *    reveals the content; the resulting Continue advances only when its
 *    narration is done. Passive scenes use the transport's automatic clock.
 * 2. A scene that requires an interaction calls `onGateCleared` when it is
 *    done. Narration never completes the interaction for the learner.
 *
 * Each scene is its own component. Because they are different component types,
 * moving between scenes unmounts the last one — so no scene can ever inherit a
 * half-finished reveal from the scene before it.
 */

import { useEffect, useState } from 'react';

import { Icon } from '../../components/icons/Icon';
import {
  AccessMap,
  ChatFeed,
  ChoiceList,
  EvidenceCard,
  FindingCard,
  IncidentTimeline,
  SceneImage,
  StageFrame,
  SystemBoard,
  TeachingNote,
  type AccessNodeView,
} from './components';
import { cuesFor } from './cues.ts';
import { useCuedReveal, useReveal } from './useReveal.ts';
import {
  CALM_STATUS,
  CORE_SYSTEMS,
  EXFIL_EVIDENCE,
  ORG,
  RUN1_BACKUP_LESSON,
  RUN1_CONFUSION,
  RUN1_CONSEQUENCE_NOTE,
  RUN1_CONSEQUENCES,
  RUN1_MISSING,
  RUN1_PATH,
  RUN1_RECOVERY_CHECKS,
  RUN1_TIMELINE,
  RUN1_WARNINGS,
  SCENE_IMAGES,
  SIGN_IN_EVIDENCE,
  SYSTEM_PURPOSES,
  WARNING_STATUS,
  type SystemStatus,
} from './content.ts';
import type { PredictionId } from './outcome.ts';

interface RunOneProps {
  stageId: string;
  /** Only the handover uses this: its button is a transition, not a Continue. */
  onNext: () => void;
  /** True when the current scene's learner-owned action may advance. */
  canContinue: boolean;
  onContinue: () => void;
  /** Called by a scene once its required interaction is complete. */
  onGateCleared: () => void;
  prediction: PredictionId | null;
  onPredict: (id: PredictionId) => void;
  predictionLocked: boolean;
  onLockPrediction: () => void;
}

export function RunOne({
  stageId,
  onNext,
  canContinue,
  onContinue,
  onGateCleared,
  prediction,
  onPredict,
  predictionLocked,
  onLockPrediction,
}: RunOneProps) {
  switch (stageId) {
    case 'opening':
      return <Opening />;
    case 'initial-access':
      return (
        <InitialAccess
          onGateCleared={onGateCleared}
          canContinue={canContinue}
          onContinue={onContinue}
        />
      );
    case 'exploration':
      return (
        <Exploration
          onGateCleared={onGateCleared}
          canContinue={canContinue}
          onContinue={onContinue}
        />
      );
    case 'prediction':
      return (
        <Prediction
          prediction={prediction}
          onPredict={onPredict}
          predictionLocked={predictionLocked}
          onLockPrediction={onLockPrediction}
        />
      );
    case 'exfiltration':
      return (
        <Exfiltration
          onGateCleared={onGateCleared}
          canContinue={canContinue}
          onContinue={onContinue}
        />
      );
    case 'warnings':
      return <Warnings />;
    case 'ransomware':
      return (
        <Ransomware
          onGateCleared={onGateCleared}
          canContinue={canContinue}
          onContinue={onContinue}
        />
      );
    case 'timeline':
      return <TimelineReveal />;
    case 'confusion':
      return <Confusion />;
    case 'backups':
      return (
        <Backups
          onGateCleared={onGateCleared}
          canContinue={canContinue}
          onContinue={onContinue}
        />
      );
    case 'consequences':
      return <Consequences />;
    default:
      return <Handover onNext={onNext} prediction={prediction} />;
  }
}

/**
 * Reports a required interaction complete, once it is.
 *
 * A hook rather than a call at the click site: a scene can be arrived at with
 * the interaction already satisfied — stepping back to one, for instance — and
 * this reports it either way.
 */
function useGate(done: boolean, onGateCleared: () => void) {
  useEffect(() => {
    if (done) onGateCleared();
  }, [done, onGateCleared]);
}

/* ── Opening ──────────────────────────────────────────────────────────────── */

function Opening() {
  return (
    <StageFrame
      time="08:42"
      eyebrow="Monday"
      title={ORG.name}
      lead={`${ORG.sector} · ${ORG.headcount}. ${ORG.detail}`}
      image={SCENE_IMAGES.opening}
      wide
    >
      {/* Orientation, not an exercise: every system says what it is for, always. */}
      <SystemBoard systems={CORE_SYSTEMS} status={CALM_STATUS} notes={SYSTEM_PURPOSES} overview />
      <p className="m2-quiet">
        Everything is working. Staff are logging in, invoices are going out, the customer team is
        taking calls.
      </p>
    </StageFrame>
  );
}

/* ── Stage 1 — initial access ─────────────────────────────────────────────── */

function InitialAccess({
  onGateCleared,
  canContinue,
  onContinue,
}: {
  onGateCleared: () => void;
  canContinue: boolean;
  onContinue: () => void;
}) {
  const [open, setOpen] = useState(false);
  useGate(open, onGateCleared);

  return (
    <StageFrame
      time="08:51"
      eyebrow="Sign-in activity"
      title="Account login from an unfamiliar location"
      lead="One line in a log nobody is reading."
      action={
        open
          ? { label: 'Continue →', onClick: onContinue, disabled: !canContinue }
          : undefined
      }
      hint={
        open
          ? canContinue
            ? undefined
            : 'Finish listening before continuing.'
          : 'Inspect the sign-in event to continue.'
      }
    >
      {open ? (
        <>
          <EvidenceCard
            title={SIGN_IN_EVIDENCE.title}
            rows={SIGN_IN_EVIDENCE.rows}
            note={SIGN_IN_EVIDENCE.note}
          />
          <TeachingNote icon="eye">
            Collecting information and monitoring it are different things. Meadowbank does the first.
          </TeachingNote>
        </>
      ) : (
        <button className="m2-alert" onClick={() => setOpen(true)}>
          <span className="m2-alert__icon" aria-hidden="true">
            <Icon name="alert" size={17} />
          </span>
          <span className="m2-alert__copy">
            <span className="m2-alert__title">Successful sign-in — Priya Raman</span>
            <span className="m2-alert__meta">08:51 · unrecognised device</span>
          </span>
          <span className="m2-alert__cta">
            Inspect
            <Icon name="search" size={14} />
          </span>
        </button>
      )}
    </StageFrame>
  );
}

/* ── Stage 2 — the attacker explores ──────────────────────────────────────── */

/**
 * A reconstruction the learner inspects in sequence. The recording is
 * independent of the map: it starts once, never seeks or pauses for a stop, and
 * Continue appears after Customer Records is reached.
 */
function Exploration({
  onGateCleared,
  canContinue,
  onContinue,
}: {
  onGateCleared: () => void;
  canContinue: boolean;
  onContinue: () => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const done = activeIndex >= RUN1_PATH.length - 1;
  useGate(done, onGateCleared);

  const selectNext = (id: string) => {
    if (RUN1_PATH[activeIndex + 1]?.id !== id) return;
    setActiveIndex((index) => index + 1);
  };
  const nodes: AccessNodeView[] = RUN1_PATH.map((node, i) => ({
    id: node.id,
    label: node.label,
    icon: node.icon,
    time: node.time,
    state: i <= activeIndex ? 'reached' : i === activeIndex + 1 ? 'next' : 'idle',
  }));

  const finding = RUN1_PATH[activeIndex];

  return (
    <StageFrame
      time="09:04 – 09:31"
      eyebrow="Where the account went"
      title="The attacker looks around"
      action={
        done
          ? { label: 'Continue →', onClick: onContinue, disabled: !canContinue }
          : undefined
      }
      hint={done && !canContinue ? 'Finish reviewing before continuing.' : undefined}
      wide
    >
      <AccessMap
        nodes={nodes}
        selectedId={finding.id}
        onSelect={selectNext}
        guided
      />
      <div className="m2-split">
        <FindingCard
          title={finding.finding.title}
          lines={finding.finding.lines}
          note={finding.finding.note}
        />
        <SceneImage slot={SCENE_IMAGES.exploration} />
      </div>
    </StageFrame>
  );
}

/* ── Stage 3 — prediction ─────────────────────────────────────────────────── */

const PREDICTIONS = [
  { id: 'encrypt', label: 'Encrypts the files immediately' },
  { id: 'steal', label: 'Steals valuable information first' },
  { id: 'detected', label: 'The organisation detects the suspicious activity' },
];

function Prediction({
  prediction,
  onPredict,
  predictionLocked,
  onLockPrediction,
}: {
  prediction: PredictionId | null;
  onPredict: (id: PredictionId) => void;
  predictionLocked: boolean;
  onLockPrediction: () => void;
}) {
  return (
    <StageFrame
      eyebrow="Your turn"
      title="What do you think happens next?"
      lead="Make a prediction. You'll see what happens as the incident unfolds."
      hint={
        prediction
          ? predictionLocked
            ? undefined
            : 'You can change your answer before locking it in.'
          : 'Choose one to continue.'
      }
    >
      {/*
        No verdict here, by design. The learner finds out whether they were
        right by watching the next three scenes, which is a better teacher than
        a tick or a cross would be — and the answer is echoed back at the end of
        the run, once the incident has actually settled it.

        Not locked, either. Nothing is revealed at the moment of choosing, so
        there is nothing to protect by fixing the answer the instant it is
        pressed — and a prediction the learner cannot change is a dead control
        on a screen whose whole purpose is to invite a guess.
      */}
      <ChoiceList
        legend="Choose one"
        choices={PREDICTIONS}
        selected={prediction ? [prediction] : []}
        onToggle={(id) => onPredict(id as PredictionId)}
        locked={predictionLocked}
      />
      {prediction && !predictionLocked && (
        <button className="btn btn--primary m2-prediction-lock" onClick={onLockPrediction}>
          Lock in prediction →
        </button>
      )}
    </StageFrame>
  );
}

/* ── Stage 4 — data leaves the organisation ───────────────────────────────── */

function Exfiltration({
  onGateCleared,
  canContinue,
  onContinue,
}: {
  onGateCleared: () => void;
  canContinue: boolean;
  onContinue: () => void;
}) {
  const [open, setOpen] = useState(false);
  useGate(open, onGateCleared);

  return (
    /*
     * No illustration here, deliberately. The transfer is evidence, and the
     * evidence card is the thing to read — the same treatment as the 08:51
     * sign-in, which is the other "open the alert" scene in this run.
     */
    <StageFrame
      time="09:46"
      eyebrow="Network activity"
      title="3.8 GB transferred externally"
      action={
        open
          ? { label: 'Continue →', onClick: onContinue, disabled: !canContinue }
          : undefined
      }
      hint={
        open
          ? canContinue
            ? undefined
            : 'Finish listening before continuing.'
          : 'Inspect the transfer to see what left.'
      }
    >
      {open ? (
        <EvidenceCard
          title={EXFIL_EVIDENCE.title}
          rows={EXFIL_EVIDENCE.rows}
          note={EXFIL_EVIDENCE.note}
          tone="bad"
        />
      ) : (
        <button className="m2-alert m2-alert--bad" onClick={() => setOpen(true)}>
          <span className="m2-alert__icon" aria-hidden="true">
            <Icon name="upload" size={17} />
          </span>
          <span className="m2-alert__copy">
            <span className="m2-alert__title">Large outbound transfer</span>
            <span className="m2-alert__meta">09:46 · 3.8 GB · external destination</span>
          </span>
          <span className="m2-alert__cta">
            Inspect
            <Icon name="search" size={14} />
          </span>
        </button>
      )}
    </StageFrame>
  );
}

/* ── Stage 5 — warning signs ──────────────────────────────────────────────── */

/*
 * The narrator describes these arriving rather than quoting them — "a colleague
 * wondering why a file will not open" — so each message lands on a new spoken
 * phrase, and the board turns as the last of them does.
 */
function Warnings() {
  const revealed = useCuedReveal(cuesFor('warnings'));
  const done = revealed >= RUN1_WARNINGS.length;

  return (
    <StageFrame
      time="10:18 – 10:29"
      eyebrow="Something is wrong"
      title="Staff start noticing"
      wide
    >
      <div className="m2-split">
        <ChatFeed messages={RUN1_WARNINGS} revealed={revealed} channel="All staff — general" />
        <div className="m2-stack">
          <SystemBoard systems={CORE_SYSTEMS} status={done ? WARNING_STATUS : CALM_STATUS} />
          <SceneImage slot={SCENE_IMAGES.warnings} />
        </div>
      </div>
    </StageFrame>
  );
}

/* ── Stage 6 — the ransomware becomes visible ─────────────────────────────── */

/**
 * The order the systems fall in when the status page is refreshed.
 *
 * Staggered rather than switched all at once: watching the board go down one
 * line at a time is the escalation. Email is deliberately not in the list — the
 * one system still working is what makes the others land.
 */
const FAILURE_ORDER = ['finance', 'customers', 'shared', 'payroll'];

function Ransomware({
  onGateCleared,
  canContinue,
  onContinue,
}: {
  onGateCleared: () => void;
  canContinue: boolean;
  onContinue: () => void;
}) {
  const [refreshed, setRefreshed] = useState(false);
  const flips = useReveal(FAILURE_ORDER.length, 620, refreshed);
  const down = refreshed ? flips : 0;
  const complete = refreshed && down >= FAILURE_ORDER.length;

  useGate(complete, onGateCleared);

  const status: Record<string, SystemStatus> = { ...WARNING_STATUS };
  for (const id of FAILURE_ORDER.slice(0, down)) status[id] = 'unavailable';

  return (
    <StageFrame
      time="10:31"
      eyebrow="System status"
      title={complete ? 'Meadowbank stops working' : 'Systems reporting problems'}
      lead={
        complete
          ? 'Files across the organisation have been encrypted — scrambled so they cannot be opened — and a ransom demand has appeared on affected machines.'
          : 'Three teams have reported problems in the last quarter of an hour. Nobody has checked the systems themselves yet.'
      }
      action={
        refreshed
          ? { label: 'Continue →', onClick: onContinue, disabled: !canContinue }
          : {
              label: 'Refresh system status',
              onClick: () => setRefreshed(true),
              variant: 'secondary',
            }
      }
      hint={
        refreshed
          ? canContinue
            ? undefined
            : 'Finish listening before continuing.'
          : 'Refresh the status board to see the current state.'
      }
      wide
    >
      <SystemBoard systems={CORE_SYSTEMS} status={status} />

      {complete && (
        <div className="m2-split">
          <p className="m2-quiet">
            Email still works. Everything the organisation uses to do its actual job does not.
          </p>
          <SceneImage slot={SCENE_IMAGES.ransomware} />
        </div>
      )}
    </StageFrame>
  );
}

/* ── Stage 7 — the real timeline ──────────────────────────────────────────── */

/*
 * The timeline assembles while the narrator says the investigation put every
 * step in order, and the conclusion under it waits for the line it belongs to:
 * "10:31 was the end of this attack, not the beginning."
 */
function TimelineReveal() {
  const cued = useCuedReveal(cuesFor('timeline'));
  const revealed = Math.min(cued, RUN1_TIMELINE.length);
  const done = cued > RUN1_TIMELINE.length;

  return (
    <StageFrame eyebrow="What the investigation later found" title="The attack did not start at 10:31">
      <IncidentTimeline entries={RUN1_TIMELINE} revealed={revealed} />
      {done && (
        <div className="m2-reveal">
          <p className="m2-reveal__line">Meadowbank discovered the attack at 10:31.</p>
          <p className="m2-reveal__strong">
            The attacker had already been inside for 1 hour 40 minutes.
          </p>
        </div>
      )}
    </StageFrame>
  );
}

/* ── Stage 8 — an unprepared response ─────────────────────────────────────── */

/*
 * The first three questions are quoted almost word for word, so they appear as
 * they are asked. The last two are not, and arrive in the pause that follows —
 * before "what was missing", which the narrator turns to next.
 */
function Confusion() {
  const cued = useCuedReveal(cuesFor('confusion'));
  const revealed = Math.min(cued, RUN1_CONFUSION.length);
  const done = cued > RUN1_CONFUSION.length;

  return (
    <StageFrame
      time="10:36 – 10:52"
      eyebrow="The response"
      title="Nobody is sure what to do"
      lead="These are reasonable questions. The problem is that no one agreed the answers in advance."
      wide
    >
      <div className="m2-split">
        <ChatFeed messages={RUN1_CONFUSION} revealed={revealed} channel="All staff — general" />
        <div className="m2-stack">
          {done && (
            <div className="m2-gap">
              <p className="m2-gap__title">What was missing</p>
              <ul className="m2-gap__list">
                {RUN1_MISSING.map((item) => (
                  <li key={item}>
                    <Icon name="cross" size={12} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <SceneImage slot={SCENE_IMAGES.confusion} />
        </div>
      </div>
    </StageFrame>
  );
}

/* ── Stage 9 — "at least we've got backups" ───────────────────────────────── */

function Backups({
  onGateCleared,
  canContinue,
  onContinue,
}: {
  onGateCleared: () => void;
  canContinue: boolean;
  onContinue: () => void;
}) {
  const [started, setStarted] = useState(false);
  const revealed = useReveal(RUN1_RECOVERY_CHECKS.length, 850, started);
  const done = started && revealed >= RUN1_RECOVERY_CHECKS.length;

  useGate(done, onGateCleared);

  return (
    <StageFrame
      time="11:20"
      eyebrow="Recovery"
      title="“At least we’ve got backups.”"
      lead="Mark Ellery, Operations Manager — and he is right. Meadowbank does have backups."
      action={
        started
          ? { label: 'Continue →', onClick: onContinue, disabled: !canContinue }
          : { label: 'Begin Recovery', onClick: () => setStarted(true), variant: 'primary' }
      }
      hint={
        started
          ? canContinue
            ? undefined
            : 'Finish listening before continuing.'
          : 'Start the recovery to see how far the backups get them.'
      }
      image={started ? undefined : SCENE_IMAGES.backups}
      /*
       * Wide in both states. The narrow card was sized for the empty placeholder
       * frame; a real photograph needs the same room the other illustrated
       * stages get, or the column caps its width and bands it top and bottom.
       */
      wide
    >
      {started && (
        <ul className="m2-checks">
          {RUN1_RECOVERY_CHECKS.slice(0, revealed).map((check) => (
            <li className={`m2-check m2-check--${check.ok ? 'ok' : 'bad'}`} key={check.label}>
              <span className="m2-check__mark" aria-hidden="true">
                <Icon name={check.ok ? 'check' : 'cross'} size={13} />
              </span>
              <span className="m2-check__label">{check.label}</span>
              <span className="m2-check__result">{check.result}</span>
              <span className="m2-check__detail">{check.detail}</span>
            </li>
          ))}
        </ul>
      )}
      {done && <TeachingNote icon="archive">{RUN1_BACKUP_LESSON}</TeachingNote>}
    </StageFrame>
  );
}

/* ── Stage 10 — consequences ──────────────────────────────────────────────── */

/*
 * Each entry arrives on one of the things the narrator lists as still to come —
 * customers to be told, questions to be answered, work to be caught up — and
 * the closing note on "an incident can continue creating cost and disruption".
 */
function Consequences() {
  const cued = useCuedReveal(cuesFor('consequences'));
  const revealed = Math.min(cued, RUN1_CONSEQUENCES.length);
  const done = cued > RUN1_CONSEQUENCES.length;

  return (
    <StageFrame eyebrow="What happened next" title="The incident outlasts the outage" wide>
      <ol className="m2-days">
        {RUN1_CONSEQUENCES.slice(0, revealed).map((entry) => (
          <li className="m2-day" key={entry.when}>
            <span className="m2-day__when">{entry.when}</span>
            <span className="m2-day__headline">{entry.headline}</span>
            <span className="m2-day__detail">{entry.detail}</span>
          </li>
        ))}
      </ol>
      {done && <TeachingNote>{RUN1_CONSEQUENCE_NOTE}</TeachingNote>}
    </StageFrame>
  );
}

/* ── The handover into run two ────────────────────────────────────────────── */

const PREDICTION_ECHO: Record<PredictionId, string> = {
  encrypt:
    'You expected the files to be encrypted straight away. They were — but only after 3.8 GB had already been copied out.',
  steal:
    'You expected information to be stolen first. It was: the data left at 09:46, 45 minutes before anything was encrypted.',
  detected:
    'You expected the suspicious activity to be detected. Nobody was looking, so the first sign was systems failing at 10:31.',
};

function Handover({ onNext, prediction }: { onNext: () => void; prediction: PredictionId | null }) {
  return (
    <StageFrame
      eyebrow="End of the first run"
      title="The attacker succeeded."
      lead="But the scale of the damage wasn’t determined by the ransomware alone."
      action={{ label: 'Run the incident again', onClick: onNext }}
      hint="This time, you’re part of the response."
    >
      {prediction && <p className="m2-quiet">{PREDICTION_ECHO[prediction]}</p>}
      <div className="m2-openings">
        <p className="m2-openings__title">
          Meadowbank had several opportunities to detect the attack, limit its spread and prepare for
          recovery.
        </p>
        <ul className="m2-openings__list">
          <li>
            <span className="m2-openings__time">08:51</span>An unusual sign-in nobody reviewed.
          </li>
          <li>
            <span className="m2-openings__time">09:04</span>One account able to reach the whole
            organisation.
          </li>
          <li>
            <span className="m2-openings__time">09:46</span>3.8 GB leaving without anyone noticing.
          </li>
          <li>
            <span className="m2-openings__time">10:36</span>No agreed plan for what to do next.
          </li>
          <li>
            <span className="m2-openings__time">11:20</span>Backups that had never been tested.
          </li>
        </ul>
      </div>
    </StageFrame>
  );
}
