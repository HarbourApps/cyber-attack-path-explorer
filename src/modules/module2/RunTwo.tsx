/**
 * Module 02, part two — Change the Outcome.
 *
 * The same attacker, the same Monday, the same 08:51. What differs is that
 * Meadowbank prepared, and that the learner is now inside the response.
 *
 * The rule this run follows: no control is allowed to make the attack go away.
 * The first sign-in is refused and the attacker finds another way; monitoring
 * spots the behaviour but does not decide what to do about it; containment
 * still leaves damage behind. Every decision moves the numbers in
 * `outcome.ts` — none of them ends the scenario.
 */

import { useEffect, useState } from 'react';

import { Icon } from '../../components/icons/Icon';
import {
  AccessMap,
  ChoiceList,
  ConsequenceCard,
  DecisionVerdict,
  EvidenceCard,
  FindingCard,
  GoodPracticeCard,
  SceneImage,
  StageFrame,
  SystemBoard,
  TeachingNote,
  type AccessNodeView,
} from './components';
import {
  DETECTION_FEEDBACK,
  DETECTION_GOOD_PRACTICE,
  PRIORITY_FEEDBACK,
  PRIORITY_GOOD_PRACTICE,
  chooseOption,
  QUALITY_LABEL,
  reviewPriorities,
  STAFF_FEEDBACK,
  STAFF_GOOD_PRACTICE,
} from './run2.ts';
import { cuesFor } from './cues.ts';
import { useCuedReveal } from './useReveal.ts';
import {
  BLAST_RADIUS_NOTE,
  CORE_SYSTEMS,
  DETECTION_ALERT,
  DETECTION_CHOICES,
  DETECTION_RESULTS,
  ORG,
  PRIORITY_ACTIONS,
  RUN2_CONTROLS,
  RUN2_PATH,
  RUN2_STAFF_ACTIONS,
  SCENE_IMAGES,
  STAFF_CHOICES,
  STAFF_RESULTS,
  type SystemStatus,
} from './content.ts';
import { RecoveryBoard } from './RecoveryBoard';
import {
  computeOutcome,
  formatDuration,
  type DetectionId,
  type Module2Decisions,
  type StaffActionId,
} from './outcome.ts';

interface RunTwoProps {
  stageId: string;
  /** Called by a scene once its required decision is made. */
  onGateCleared: () => void;
  /** True when the current interaction's Continue action may advance. */
  canContinue: boolean;
  onContinue: () => void;
  decisions: Module2Decisions;
  update: (patch: Partial<Module2Decisions>) => void;
}

/**
 * Learner-owned scenes report their decision, show personalised feedback and
 * keep their Continue action disabled until the feedback narration is done.
 */
export function RunTwo({
  stageId,
  onGateCleared,
  canContinue,
  onContinue,
  decisions,
  update,
}: RunTwoProps) {
  switch (stageId) {
    case 'brief':
      return <Brief />;
    case 'compromise':
      return <Compromise />;
    case 'limited-access':
      return (
        <LimitedAccess
          onGateCleared={onGateCleared}
          canContinue={canContinue}
          onContinue={onContinue}
        />
      );
    case 'detection':
      return (
        <Detection
          onGateCleared={onGateCleared}
          canContinue={canContinue}
          onContinue={onContinue}
          detection={decisions.detection}
          onChoose={(id) => update({ detection: id })}
        />
      );
    case 'prioritisation':
      return (
        <Prioritisation
          onGateCleared={onGateCleared}
          canContinue={canContinue}
          onContinue={onContinue}
          priorities={decisions.priorities}
          onCommit={(ids) => update({ priorities: ids })}
        />
      );
    case 'containment':
      return <Containment decisions={decisions} />;
    case 'staff-response':
      return (
        <StaffResponse
          onGateCleared={onGateCleared}
          canContinue={canContinue}
          onContinue={onContinue}
          staffAction={decisions.staffAction}
          onChoose={(id) => update({ staffAction: id })}
        />
      );
    default:
      return (
        <RecoveryBoard
          onGateCleared={onGateCleared}
          canContinue={canContinue}
          onContinue={onContinue}
          order={decisions.recoveryOrder}
          missteps={decisions.recoveryMissteps}
          onChange={(recoveryOrder, recoveryMissteps) =>
            update({ recoveryOrder, recoveryMissteps })
          }
        />
      );
  }
}

/** Reports a required decision made, once it is. Mirrors run one's `useGate`. */
function useGate(done: boolean, onGateCleared: () => void) {
  useEffect(() => {
    if (done) onGateCleared();
  }, [done, onGateCleared]);
}

/* ── What changed since last time ─────────────────────────────────────────── */

function Brief() {
  return (
    <StageFrame
      eyebrow="Twelve months later"
      title="Same attacker. Better prepared organisation."
      lead={`${ORG.name} has made five changes. None of them makes an attack impossible — each one creates an opportunity.`}
      hint="You will be making the decisions this time."
      /* The same room as the opening scene, visibly better run. The picture is
         what says "this is still Meadowbank" before the five changes are read. */
      image={SCENE_IMAGES.brief}
      wide
    >
      <ul className="m2-controls">
        {RUN2_CONTROLS.map((control) => (
          <li className="m2-control" key={control.id}>
            <span className="m2-control__icon" aria-hidden="true">
              <Icon name={control.icon} size={17} />
            </span>
            <span className="m2-control__purpose">{control.purpose}</span>
            <span className="m2-control__name">{control.name}</span>
            <span className="m2-control__plain">{control.plain}</span>
          </li>
        ))}
      </ul>
    </StageFrame>
  );
}

/* ── Stage 1 — initial compromise ─────────────────────────────────────────── */

const COMPROMISE_BEATS = [
  {
    time: '08:51',
    title: 'Sign-in refused',
    text: 'The stolen password is correct. It is not enough on its own — the account asks for a second check the attacker cannot supply.',
    tone: 'good' as const,
  },
  {
    time: '08:58',
    title: 'The attacker changes approach',
    text: 'Rather than force the account, they look for someone who will approve access for them. A message goes to a member of the customer services team, pretending to be an urgent IT request.',
    tone: 'watch' as const,
  },
  {
    time: '09:06',
    title: 'Limited access gained',
    text: 'Joel Whitfield approves a sign-in prompt he did not expect. The attacker is inside — as Joel, with only what Joel can reach.',
    tone: 'bad' as const,
  },
];

/*
 * Three beats, told out loud: the password still works but is no longer enough,
 * the attacker changes approach, and a person is persuaded to approve the access
 * instead. Each appears as it is said; the note follows on "watch what happens
 * next".
 */
function Compromise() {
  const cued = useCuedReveal(cuesFor('compromise'));
  const revealed = Math.min(cued, COMPROMISE_BEATS.length);
  const done = cued > COMPROMISE_BEATS.length;

  return (
    <StageFrame
      time="08:51"
      eyebrow="Initial access"
      title="The first attempt is blocked"
      /* The mechanism of the second attempt, which the beats describe but cannot
         show: a real person approving a prompt they did not ask for. */
      image={SCENE_IMAGES.compromise}
      wide
    >
      <ol className="m2-beats">
        {COMPROMISE_BEATS.slice(0, revealed).map((beat) => (
          <li className={`m2-beat m2-beat--${beat.tone}`} key={beat.time}>
            <span className="m2-clock m2-clock--sm">{beat.time}</span>
            <span className="m2-beat__title">{beat.title}</span>
            <span className="m2-beat__text">{beat.text}</span>
          </li>
        ))}
      </ol>
      {done && (
        <TeachingNote icon="lock">
          The second sign-in check did not make compromise impossible. It cost the attacker fifteen
          minutes, forced them onto a route that involved a person and left a record, and meant they
          arrived as a customer services adviser rather than as finance. Time, visibility and less
          access — that is what the control bought, and the rest of this run spends it.
        </TeachingNote>
      )}
    </StageFrame>
  );
}

/* ── Stage 2 — least privilege ────────────────────────────────────────────── */

function LimitedAccess({
  onGateCleared,
  canContinue,
  onContinue,
}: {
  onGateCleared: () => void;
  canContinue: boolean;
  onContinue: () => void;
}) {
  const [seen, setSeen] = useState<string[]>([RUN2_PATH[0].id]);
  const [selected, setSelected] = useState<string>(RUN2_PATH[0].id);

  const nodes: AccessNodeView[] = RUN2_PATH.map((node) => ({
    id: node.id,
    label: node.label,
    icon: node.icon,
    time: node.time,
    state: node.time === '—' ? 'restricted' : 'reached',
  }));

  const finding = RUN2_PATH.find((n) => n.id === selected)!;
  const done = seen.length >= RUN2_PATH.length;
  useGate(done, onGateCleared);

  return (
    <StageFrame
      time="09:06 – 09:14"
      eyebrow="How far the account goes"
      title="The same attack, a much smaller reach"
      action={
        done
          ? { label: 'Continue →', onClick: onContinue, disabled: !canContinue }
          : undefined
      }
      hint={
        done
          ? canContinue
            ? undefined
            : 'Finish listening before continuing.'
          : 'Select each system to see what the account could do there.'
      }
      wide
    >
      <AccessMap
        nodes={nodes}
        selectedId={selected}
        onSelect={(id) => {
          setSelected(id);
          setSeen((s) => (s.includes(id) ? s : [...s, id]));
        }}
      />
      <FindingCard
        title={finding.finding.title}
        lines={finding.finding.lines}
        note={finding.finding.note}
        tone={finding.time === '—' ? 'good' : 'bad'}
      />
      {done && <TeachingNote icon="key">{BLAST_RADIUS_NOTE}</TeachingNote>}
    </StageFrame>
  );
}

/* ── Stage 3 — the alert, and the first real decision ─────────────────────── */

function Detection({
  onGateCleared,
  canContinue,
  onContinue,
  detection,
  onChoose,
}: {
  onGateCleared: () => void;
  canContinue: boolean;
  onContinue: () => void;
  detection: DetectionId | null;
  onChoose: (id: DetectionId) => void;
}) {
  /*
   * Draft, then commit. Choosing an option and immediately being told what it
   * did turns the screen into a quiz; holding the decision until the learner
   * says "this is what we're doing" is what makes it a decision.
   */
  const [draft, setDraft] = useState<DetectionId | null>(detection);
  const result = detection ? DETECTION_RESULTS[detection] : null;
  const feedback = detection ? DETECTION_FEEDBACK[detection] : null;
  useGate(detection !== null, onGateCleared);

  return (
    <StageFrame
      time={DETECTION_ALERT.time}
      eyebrow="Detect · the alert"
      title={DETECTION_ALERT.title}
      action={
        detection
          ? { label: 'Continue →', onClick: onContinue, disabled: !canContinue }
          : { label: 'Commit decision', onClick: () => draft && onChoose(draft), disabled: !draft }
      }
      hint={
        detection
          ? canContinue
            ? undefined
            : 'Listen to the good-practice response before continuing.'
          : 'Choose how the team responds, then commit.'
      }
      wide
    >
      <EvidenceCard
        title={`Alert raised at ${DETECTION_ALERT.time}`}
        rows={DETECTION_ALERT.rows}
        note={DETECTION_ALERT.note}
      />

      <ChoiceList
        legend="The attacker is still active. What does the team do?"
        choices={DETECTION_CHOICES}
        selected={detection ? [detection] : draft ? [draft] : []}
        onToggle={(id) => setDraft(id as DetectionId)}
        locked={detection !== null}
      />

      {feedback && result && (
        <>
          <DecisionVerdict feedback={feedback} />
          <ConsequenceCard
            time={result.time}
            headline={result.headline}
            detail={result.detail}
            tone={detection === 'monitor' ? 'bad' : 'good'}
          />
          {/*
            Under a weaker outcome the learner is also told what the stronger
            response would have been. Nothing is added under `disable`: the
            explanation of why it was strong already is the guidance.
          */}
          {feedback.quality !== 'strong' && (
            <GoodPracticeCard guidance={DETECTION_GOOD_PRACTICE} />
          )}
        </>
      )}
    </StageFrame>
  );
}

/* ── Stage 4 — two things, right now ──────────────────────────────────────── */

function Prioritisation({
  onGateCleared,
  canContinue,
  onContinue,
  priorities,
  onCommit,
}: {
  onGateCleared: () => void;
  canContinue: boolean;
  onContinue: () => void;
  priorities: string[];
  onCommit: (ids: string[]) => void;
}) {
  const committed = priorities.length === 2;
  const [draft, setDraft] = useState<string[]>(priorities);
  useGate(committed, onGateCleared);

  const toggle = (id: string) => setDraft((d) => chooseOption(d, id, 2));

  /*
   * What waited. Only the delays that actually cost something are listed — a
   * consequence the learner can see the sense of teaches more than an
   * exhaustive account of everything they did not press.
   */
  const delayed = PRIORITY_ACTIONS.filter(
    (action) => !priorities.includes(action.id) && PRIORITY_FEEDBACK[action.id].delayedCost,
  );

  /* How the pair stands against the one this scenario would reach for first. */
  const review = reviewPriorities(priorities);

  return (
    <StageFrame
      time="09:30"
      eyebrow="Contain · under pressure"
      title="You have capacity for two immediate actions"
      lead="Everything else will still happen — but later. Choose what the team does now."
      action={
        committed
          ? { label: 'Continue →', onClick: onContinue, disabled: !canContinue }
          : {
              label: 'Commit these two',
              onClick: () => onCommit(draft),
              disabled: draft.length !== 2,
            }
      }
      /* At capacity the list stays live, so the hint says what pressing a third
         option will do rather than leaving the learner to discover it. */
      hint={
        committed
          ? canContinue
            ? undefined
            : 'Listen to the good-practice response before continuing.'
          : draft.length < 2
            ? `${draft.length} of 2 chosen`
            : '2 of 2 chosen — choosing another swaps out the first'
      }
      wide
    >
      <ChoiceList
        legend="Choose two"
        choices={PRIORITY_ACTIONS}
        selected={committed ? priorities : draft}
        onToggle={toggle}
        locked={committed}
      />

      {committed && (
        <div className="m2-result-pair">
          <div className="m2-result-pair__col">
            <p className="m2-result-pair__title">
              <Icon name="check" size={13} />
              What you prioritised
            </p>
            <ul className="m2-priority-results">
              {priorities.map((id) => {
                const action = PRIORITY_ACTIONS.find((a) => a.id === id)!;
                const feedback = PRIORITY_FEEDBACK[id];
                return (
                  <li key={id}>
                    <p className="m2-priority-results__head">
                      {action.label}
                      <span className={`m2-quality m2-quality--${feedback.quality}`}>
                        {QUALITY_LABEL[feedback.quality]}
                      </span>
                    </p>
                    <p className="m2-priority-results__value">{feedback.value}</p>
                    <p className="m2-priority-results__effect">{feedback.immediate}</p>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="m2-result-pair__col m2-result-pair__col--muted">
            <p className="m2-result-pair__title">
              <Icon name="clock" size={13} />
              What had to wait
            </p>
            {delayed.length > 0 ? (
              <ul className="m2-priority-results">
                {delayed.map((action) => (
                  <li key={action.id}>
                    <p className="m2-priority-results__head">{action.label} — delayed</p>
                    <p className="m2-priority-results__effect">
                      {PRIORITY_FEEDBACK[action.id].delayed}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m2-priority-results__effect">
                Nothing else was left long enough to cost anything.
              </p>
            )}
          </div>
        </div>
      )}

      {/*
        Only when the pair was not the one the scenario points at. The exercise
        is about priority under limited capacity, so what they did choose is
        characterised honestly first — a trade-off if it was defensible — and
        the recommended pair follows.
      */}
      {committed && !review.matched && (
        <>
          <p className="m2-quiet">{review.summary}</p>
          <GoodPracticeCard guidance={PRIORITY_GOOD_PRACTICE} />
        </>
      )}
    </StageFrame>
  );
}

/* ── Stage 5 — containment ────────────────────────────────────────────────── */

function Containment({ decisions }: { decisions: Module2Decisions }) {
  const outcome = computeOutcome(decisions);
  const isolated = decisions.priorities.includes('isolate');
  const shutdown = decisions.priorities.includes('shutdown');

  const status: Record<string, SystemStatus> = {
    email: shutdown ? 'unavailable' : 'operational',
    shared: outcome.systemsAffected >= 2 ? 'affected' : 'isolated',
    finance: 'isolated',
    customers: outcome.systemsAffected >= 3 ? 'affected' : 'isolated',
    payroll: outcome.systemsAffected >= 4 ? 'affected' : 'isolated',
  };

  const notes: Record<string, string> = {
    email: shutdown ? 'Taken down with everything else.' : 'Unaffected — still usable.',
    shared: outcome.systemsAffected >= 2 ? 'Partly encrypted before containment.' : 'Reached, then cut off.',
    finance: 'Out of reach of the compromised account throughout.',
    customers:
      outcome.systemsAffected >= 3 ? 'Some records encrypted.' : 'Separated before the attacker reached it.',
    payroll: outcome.systemsAffected >= 4 ? 'Affected late in the incident.' : 'Never reached.',
  };

  return (
    <StageFrame
      time={outcome.containedAt}
      eyebrow="Containment"
      title="The attack still did damage. It did not spread."
      lead={`${outcome.systemsAffected} of ${outcome.systemsTotal} core systems affected — and the attacker had ${formatDuration(outcome.dwellMinutes)} inside rather than ${formatDuration(100)}.`}
      wide
    >
      <SystemBoard systems={CORE_SYSTEMS} status={status} notes={notes} />
      {/*
        The board keeps the full width — it is the measure of what containment
        achieved. The picture sits beside what held, where it answers the
        question the board raises: this happened because people worked to a
        plan. It is the same room and the same people as the unprepared run.
      */}
      <div className="m2-split">
        <div className="m2-held">
          <p className="m2-held__title">
            <Icon name="shield-check" size={14} />
            Held
          </p>
          <ul className="m2-held__list">
            {outcome.held.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <SceneImage slot={SCENE_IMAGES.containment} />
      </div>
      {!isolated && !shutdown && (
        <p className="m2-quiet">
          With the first two actions spent elsewhere, the disruption travelled a little further
          before the account was closed.
        </p>
      )}
    </StageFrame>
  );
}

/* ── Stage 6 — the organisation responds ──────────────────────────────────── */

function StaffResponse({
  onGateCleared,
  canContinue,
  onContinue,
  staffAction,
  onChoose,
}: {
  onGateCleared: () => void;
  canContinue: boolean;
  onContinue: () => void;
  staffAction: StaffActionId | null;
  onChoose: (id: StaffActionId) => void;
}) {
  const [draft, setDraft] = useState<StaffActionId | null>(staffAction);
  const feedback = staffAction ? STAFF_FEEDBACK[staffAction] : null;
  useGate(staffAction !== null, onGateCleared);

  return (
    <StageFrame
      time="09:55"
      eyebrow="Respond · communication"
      title="Staff need instructions now"
      lead="The normal email service is affected. The incident plan names who decides and how people are told — the rest is your call."
      action={
        staffAction
          ? { label: 'Continue →', onClick: onContinue, disabled: !canContinue }
          : { label: 'Commit decision', onClick: () => draft && onChoose(draft), disabled: !draft }
      }
      hint={
        staffAction
          ? canContinue
            ? undefined
            : 'Listen to the good-practice response before continuing.'
          : 'Choose how you communicate, then commit.'
      }
      wide
    >
      <div className="m2-split">
        <ul className="m2-actions">
          {RUN2_STAFF_ACTIONS.map((action) => (
            <li key={action}>
              <Icon name="check" size={13} />
              {action}
            </li>
          ))}
        </ul>

        <div className="m2-decision">
          <ChoiceList
            legend="How do you communicate?"
            choices={STAFF_CHOICES}
            selected={staffAction ? [staffAction] : draft ? [draft] : []}
            onToggle={(id) => setDraft(id as StaffActionId)}
            locked={staffAction !== null}
          />
        </div>
      </div>

      {feedback && staffAction && (
        <>
          <DecisionVerdict feedback={feedback} />
          <ConsequenceCard
            headline="What happens next"
            detail={STAFF_RESULTS[staffAction]}
            tone={staffAction === 'alt-channel' ? 'good' : staffAction === 'wait' ? 'bad' : 'watch'}
          />
          {feedback.quality !== 'strong' && <GoodPracticeCard guidance={STAFF_GOOD_PRACTICE} />}
        </>
      )}
    </StageFrame>
  );
}
