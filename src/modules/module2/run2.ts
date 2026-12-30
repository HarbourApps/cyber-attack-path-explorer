/**
 * Module 02, run two — the decisions, and what the learner is told about them.
 *
 * The rule this file exists to enforce: no decision is ever "correct" or
 * "incorrect". Real incident decisions are made on partial information under
 * time pressure, and most of them are trades. So every choice is judged on one
 * of three honest categories, and every judgement has to say *why* and *what it
 * cost* — not just which option was highlighted.
 *
 *   strong      the best available response given what is known at the time
 *   reasonable  defensible, but it buys something at a real price
 *   risky       creates significant extra exposure, delay or disruption
 *
 * A "risky" choice is still a choice the scenario continues from. Nothing here
 * blocks the learner or makes them start again.
 *
 * Consequence alone is not teaching, though. Wherever a decision comes out as
 * `reasonable` or `risky`, the learner is also shown the response this scenario
 * would recommend and why — briefly, and never as "the industry standard",
 * because incident response is contextual and there is rarely one universal
 * answer. What they chose, what it caused, and what the stronger response would
 * have been: all three, every time.
 */

import { RECOVERY_SERVICES } from './content.ts';

export type DecisionQuality = 'strong' | 'reasonable' | 'risky';

export const QUALITY_LABEL: Record<DecisionQuality, string> = {
  strong: 'Strong choice',
  reasonable: 'Reasonable trade-off',
  risky: 'Risky choice',
};

/**
 * The response this scenario recommends, shown under a weaker outcome.
 *
 * Compact on purpose: one action, one reason, and at most a few short lines of
 * why. A learner who has just read their own consequence will not read an essay
 * underneath it.
 */
export interface GoodPractice {
  /** Heading. Both wordings are honest; neither claims universality. */
  heading: string;
  /** The recommended action, in one line. */
  action: string;
  /** Why it is the stronger response here. */
  why: string;
  /** A few short supporting points. Kept scannable. */
  points: string[];
}

export const GOOD_PRACTICE_HEADING = 'Good-practice response';

/**
 * What pressing an option does to a selection that has not been committed yet.
 *
 * The rule is that there is always something sensible to do. Pressing a chosen
 * option clears it; pressing a new one takes it. Where only one may be held the
 * new choice replaces the old; where the learner is at capacity, the new choice
 * displaces the one chosen longest ago rather than being refused.
 *
 * Nothing is ever declined, because a decision that has not been committed is
 * one the learner is still entitled to change. The capacity still holds — they
 * simply never meet it as a dead control.
 */
export function chooseOption(selected: string[], id: string, max: number): string[] {
  if (selected.includes(id)) return selected.filter((choice) => choice !== id);
  if (max === 1) return [id];
  if (selected.length < max) return [...selected, id];
  return [...selected.slice(1), id];
}

/** What the learner is told once a decision is committed. */
export interface DecisionFeedback {
  quality: DecisionQuality;
  /** One line: what they actually did. */
  headline: string;
  /** One or two sentences of what happened as a result. */
  detail: string;
  /** Concrete things the decision bought. */
  gained: string[];
  /** The honest price. Every option has one — including the strong ones. */
  tradeoff: string;
}

/* ── 1. DETECT — the security alert ───────────────────────────────────────── */

export const DETECTION_FEEDBACK: Record<string, DecisionFeedback> = {
  disable: {
    quality: 'strong',
    headline: 'You prioritised containment.',
    detail:
      'The account was disabled and its active sessions ended at 09:26 — eight minutes after the alert was raised.',
    gained: [
      'Attacker access ended quickly',
      'Further file access stopped',
      'The investigation carried on afterwards, with the attacker already out',
    ],
    tradeoff:
      'Joel lost access to his own systems for about forty minutes, and he had done nothing wrong.',
  },
  investigate: {
    quality: 'reasonable',
    headline: 'You confirmed the alert before disrupting anyone.',
    detail:
      'The team checked the activity against Joel’s normal work, confirmed it was not him, and contained it at 09:41.',
    gained: [
      'Certainty before interrupting a colleague',
      'A clearer record of what the attacker actually did',
    ],
    tradeoff:
      'The attacker stayed active for another twenty-three minutes, and copied more in that time.',
  },
  monitor: {
    quality: 'risky',
    headline: 'You kept watching rather than closing the account.',
    detail:
      'The alert already showed an approved sign-in followed by behaviour unlike the account, so there were grounds to act. Observation continued until 10:16, and a known suspicious account stayed usable throughout.',
    gained: ['A detailed picture of the attacker’s activity'],
    tradeoff:
      'Nearly another hour inside: more files copied, and more of the environment reached before anything was closed.',
  },
};

/**
 * Shown under `investigate` and `monitor`. Nothing is added under `disable` —
 * the explanation of why it was strong is already the guidance.
 */
export const DETECTION_GOOD_PRACTICE: GoodPractice = {
  heading: GOOD_PRACTICE_HEADING,
  action: 'Disable the compromised account and escalate immediately.',
  why: 'Containment removes the attacker’s access while the investigation continues.',
  points: [
    'Suspicious activity is already happening.',
    'Removing access limits the attacker’s remaining opportunity.',
    'The employee’s access can be restored if the alert turns out to be innocent.',
    'Investigation carries on after containment, not instead of it.',
  ],
};

/* ── 2. CONTAIN — two immediate priorities ────────────────────────────────── */

export interface PriorityFeedback {
  /** How good a use of the first two slots this was. */
  quality: DecisionQuality;
  /** What doing it now bought. */
  value: string;
  /** What actually happened because it was done first. */
  immediate: string;
  /** What it cost to leave until later. */
  delayed: string;
  /** Whether leaving it until later actually cost anything. */
  delayedCost: boolean;
}

export const PRIORITY_FEEDBACK: Record<string, PriorityFeedback> = {
  isolate: {
    quality: 'strong',
    value: 'Stops the disruption spreading from the machine the attacker is on.',
    immediate: 'The affected laptop and its sessions came off the network within minutes.',
    delayed: 'Encryption reached further across the shared drive before the device was taken off.',
    delayedCost: true,
  },
  backups: {
    quality: 'strong',
    value: 'Recovery can start from a copy you already know is untouched.',
    immediate: 'The backup platform was confirmed separated and intact before anything else began.',
    delayed:
      'Backups were checked under pressure at the moment they were needed, which cost time at the start of recovery.',
    delayedCost: true,
  },
  credentials: {
    quality: 'strong',
    value: 'Closes the way back in, rather than only the way currently in use.',
    immediate: 'Affected sign-ins were reset and any sessions still open were revoked.',
    delayed: 'Sessions the attacker still held stayed usable for longer than they needed to.',
    delayedCost: true,
  },
  evidence: {
    quality: 'reasonable',
    value:
      'Lets the organisation say what happened and whose information was involved — which the questions afterwards depend on.',
    immediate: 'Logs and a system image were captured before any rebuilding started.',
    delayed: 'Some forensic information was lost when systems were later rebuilt.',
    delayedCost: true,
  },
  staff: {
    quality: 'reasonable',
    value: 'People stop using affected systems, and stop filling the silence with guesses.',
    immediate: 'Staff were told what was happening and what to leave alone.',
    delayed: 'Confusion continued for longer, and some people kept using affected resources.',
    delayedCost: true,
  },
  shutdown: {
    quality: 'risky',
    value: 'It does stop the spread — everywhere, all at once.',
    immediate:
      'Everything went off, including the services that were still working and some of the evidence.',
    delayed: 'Nothing was switched off wholesale, so the systems still working stayed up.',
    delayedCost: false,
  },
};

/**
 * The pair this scenario would reach for first: close the attacker's route back
 * in, and stop what is already happening from spreading. Everything else on the
 * list matters — it simply follows, and the exercise is about what two things
 * can be done at once, not about which actions are worth doing.
 */
export const PREFERRED_PRIORITIES = ['credentials', 'isolate'] as const;

export const PRIORITY_GOOD_PRACTICE: GoodPractice = {
  heading: GOOD_PRACTICE_HEADING,
  action: 'Disable compromised credentials, and isolate affected devices.',
  why: 'Together they contain active access and stop the immediate spread, which is what the first two slots are worth most on.',
  points: [
    'Disabling credentials closes the attacker’s route back in.',
    'Isolating affected devices limits how far the disruption travels.',
    'Evidence, staff warning and backup checks are all important — they follow immediately afterwards.',
  ],
};

export interface PriorityReview {
  /** True when the learner chose the pair above, in either order. */
  matched: boolean;
  /** True when what they chose was defensible, even if it was not the pair. */
  defensible: boolean;
  /** How to characterise their pair — honestly, not as a mark. */
  summary: string;
}

/**
 * How the learner's two choices stand against the preferred pair.
 *
 * A different pair of sound actions is a trade-off under limited capacity, not
 * a wrong answer, and this says so. Only a pair that creates disruption of its
 * own is described as costing something.
 */
export function reviewPriorities(chosen: string[]): PriorityReview {
  const preferred = new Set<string>(PREFERRED_PRIORITIES);
  const matched =
    chosen.length === preferred.size && chosen.every((id) => preferred.has(id));
  const defensible = chosen.every((id) => PRIORITY_FEEDBACK[id]?.quality !== 'risky');

  return {
    matched,
    defensible,
    summary: matched
      ? 'You spent both slots on containing active access and stopping the spread.'
      : defensible
        ? 'Both of these were defensible, and both needed doing. Under limited capacity this is a question of order rather than of importance.'
        : 'One of these created significant disruption of its own, which is what makes the order of the first two actions matter.',
  };
}

/* ── 3. RESPOND — telling 320 people ──────────────────────────────────────── */

export const STAFF_FEEDBACK: Record<string, DecisionFeedback> = {
  'alt-channel': {
    quality: 'strong',
    headline: 'One message, one source, everyone at once.',
    detail:
      'The channel was agreed long before today, so nobody had to work out where to look or whether the message was genuine.',
    gained: [
      '320 staff had the same three instructions within twenty minutes',
      'Rumours had nothing to fill',
      'People stopped using the affected systems',
    ],
    tradeoff:
      'It only works because it was set up and practised in advance — on the day is too late to agree it.',
  },
  managers: {
    quality: 'reasonable',
    headline: 'You reached people through their managers.',
    detail:
      'Most teams were briefed within the hour, but a message passed along by hand changes shape on the way.',
    gained: ['Most people were reached', 'Managers could answer questions in context'],
    tradeoff:
      'Two teams got a different version, and a handful of people kept working on affected files longer than they should have.',
  },
  wait: {
    quality: 'risky',
    headline: 'You waited for email to come back before saying anything.',
    detail:
      'The incident was still live, and 320 people had no instructions while it was.',
    gained: ['Nothing was said that later turned out to be wrong'],
    tradeoff:
      'Staff filled the silence themselves: several kept opening shared files, and one team restarted machines the responders needed left alone.',
  },
};

/** Shown under `managers` and `wait`. */
export const STAFF_GOOD_PRACTICE: GoodPractice = {
  heading: GOOD_PRACTICE_HEADING,
  action:
    'Use one pre-agreed alternative communication channel, so everyone receives the same verified instructions at the same time.',
  why: 'A single verified source reaches everyone at once, on a system the incident has not affected.',
  points: [
    'One source people can trust, rather than a message they have to judge.',
    'The same instructions everywhere, at the same moment.',
    'Manager cascades can distort or delay the message on the way.',
  ],
};

/* ── 4. RECOVER — one dependency at a time ────────────────────────────────── */

export interface RecoveryOption {
  id: string;
  label: string;
  /** `blocked` means something it depends on is not back yet. */
  state: 'available' | 'blocked';
  /** Services it is waiting on, when blocked. */
  missing: string[];
  /** The best of the available options, by the organisation's own priorities. */
  best: boolean;
}

export interface RecoveryPrompt {
  prompt: string;
  options: RecoveryOption[];
}

/**
 * The documented order Meadowbank restores in, which is also the order its
 * dependencies allow. Identity first is not a preference — nothing else can be
 * trusted until people and systems can prove who they are.
 */
const PRIORITY_ORDER = ['identity', 'shared', 'customers', 'finance', 'payroll', 'email'];

const labelOf = (id: string) => RECOVERY_SERVICES.find((s) => s.id === id)?.label ?? id;

/**
 * The next question in the recovery, worked out from what is already back.
 *
 * Three options each time: the service the organisation's priorities point at,
 * one that is genuinely still blocked by a dependency, and one that could come
 * back but matters less right now. Ordered as the services themselves are, so
 * position never gives the answer away.
 *
 * Returns `null` when there is nothing meaningful left to decide — at which
 * point the remaining services follow in dependency order on their own.
 */
export function nextRecoveryPrompt(restored: string[]): RecoveryPrompt | null {
  const done = new Set(restored);
  const remaining = PRIORITY_ORDER.filter((id) => !done.has(id));
  /*
   * Stop while there is still a real choice to make. With two services left the
   * question is only "which of these two, and the other one straight after" —
   * the dependency lesson has already landed, and asking again would be
   * arithmetic rather than a decision. The last two follow on their own.
   */
  if (remaining.length < 3) return null;

  const isAvailable = (id: string) =>
    (RECOVERY_SERVICES.find((s) => s.id === id)?.requires ?? []).every((dep) => done.has(dep));

  const available = remaining.filter(isAvailable);
  const blocked = remaining.filter((id) => !isAvailable(id));
  if (available.length === 0) return null;

  /*
   * Three options: what the priorities point at, a lesser one that could also
   * come back, and something genuinely still waiting on a dependency. At the
   * very start nothing but identity is available, so the other two are both
   * blocked — which is the lesson of that first question.
   */
  const best = available[0];
  const alternative = available.slice(1).pop();
  const chosen = [best, alternative].filter((id): id is string => Boolean(id));
  for (const id of [...blocked].reverse()) {
    if (chosen.length >= 3) break;
    chosen.push(id);
  }
  const options: RecoveryOption[] = RECOVERY_SERVICES.filter((s) => chosen.includes(s.id)).map(
    (service) => ({
      id: service.id,
      label: service.label,
      state: isAvailable(service.id) ? 'available' : 'blocked',
      missing: service.requires.filter((dep) => !done.has(dep)).map(labelOf),
      best: service.id === best,
    }),
  );

  return {
    prompt: restored.length === 0 ? 'What must come back first?' : 'What should come back next?',
    options,
  };
}

/** Whatever is left, in an order that respects every dependency. */
export function completeRecovery(restored: string[]): string[] {
  const done = [...restored];
  let guard = RECOVERY_SERVICES.length + 1;

  while (done.length < PRIORITY_ORDER.length && guard-- > 0) {
    const next = PRIORITY_ORDER.find(
      (id) =>
        !done.includes(id) &&
        (RECOVERY_SERVICES.find((s) => s.id === id)?.requires ?? []).every((dep) =>
          done.includes(dep),
        ),
    );
    if (!next) break;
    done.push(next);
  }

  return done;
}

/** Told to the learner before the first choice, so the mechanic is never guessed at. */
export const RECOVERY_MECHANIC =
  'Restore services one step at a time. If a service depends on something that is not yet available, we’ll show you what it needs.';

/** What the learner is told after each recovery choice. */
export const RECOVERY_RESPONSES = {
  blocked: (label: string, missing: string[]) => ({
    heading: 'Not yet',
    detail: `${label} depends on ${listOf(missing)}, which ${
      missing.length === 1 ? 'is' : 'are'
    } not available yet. Pick something else and come back to it.`,
  }),
  /** The first choice sets the foundation; later good ones simply build on it. */
  best: (label: string, foundation: boolean) =>
    foundation
      ? {
          heading: 'Strong foundation',
          detail: `${label} is what the rest of the recovery rests on. Everything that follows can now come back safely.`,
        }
      : {
          heading: 'Good next step',
          detail: `${label} was available, and it is what most people are waiting on. The services that depend on it can follow.`,
        },
  alternative: (label: string) => ({
    heading: 'Reasonable trade-off',
    detail: `${label} could come back now, and it did. It matters less to Meadowbank today than the services people are waiting on, so those waited a little longer.`,
  }),
};

/**
 * The full chain a service sits at the end of, in dependency order.
 *
 * Drawn rather than described: seeing `Identity & access → Shared file storage
 * → Finance` is what makes the point that these are linked, not ranked.
 */
export function dependencyChain(id: string): { id: string; label: string }[] {
  const chain: string[] = [];

  const walk = (serviceId: string) => {
    const service = RECOVERY_SERVICES.find((s) => s.id === serviceId);
    for (const dep of service?.requires ?? []) walk(dep);
    if (!chain.includes(serviceId)) chain.push(serviceId);
  };

  walk(id);
  return chain.map((serviceId) => ({ id: serviceId, label: labelOf(serviceId) }));
}

/**
 * What the learner's own restore order came to.
 *
 * Reports rather than marks, and never claims there is one perfect order: this
 * is the sequence Meadowbank's dependencies and its own priorities point at,
 * and a different organisation would have a different one.
 */
export function recoveryOrderNotes(order: string[]): string[] {
  const rank = (id: string) => PRIORITY_ORDER.indexOf(id);
  const notes: string[] = [];

  /* One note per service that jumped the queue, not one per pair it jumped. */
  for (let i = 0; i < order.length && notes.length < 2; i++) {
    const overtaken = order.slice(i + 1).filter((id) => rank(id) < rank(order[i]));
    if (overtaken.length === 0) continue;

    notes.push(
      `${labelOf(order[i])} came back before ${listOf(overtaken.map(labelOf))}, so ${
        overtaken.length === 1 ? 'it was' : 'they were'
      } restored later than Meadowbank’s own priorities would have put ${
        overtaken.length === 1 ? 'it' : 'them'
      }.`,
    );
  }

  return notes;
}

function listOf(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

export const RECOVERY_LESSON =
  'Recovery is a sequence of dependencies, not a Restore button. The order decides who is affected, and for how long.';

export const RECOVERY_CONTEXT_NOTE =
  'This sequence belongs to Meadowbank: its dependencies and its own priorities are what put identity first and email last. Another organisation, with different systems and different obligations, would work out a different order — and would test it before it needed it.';
