/**
 * Module 02 — what the learner's decisions actually change.
 *
 * There is no score here. The learner's choices move a small set of measures an
 * organisation would genuinely care about — how long the attacker had, how far
 * they got, how much data left, how quickly the response came together, how
 * long the disruption lasted — and the comparison screen reads those measures
 * back.
 *
 * Everything in this file is a pure function of `Module2Decisions`, so a replay
 * that resets the decisions resets the outcome exactly, and the numbers are
 * reproducible rather than random. They are illustrative, not forecasts: what
 * matters is that they stay internally consistent with what the learner did.
 */

import { RECOVERY_IDEAL_ORDER, RECOVERY_SERVICES } from './content.ts';

export type PredictionId = 'encrypt' | 'steal' | 'detected';
export type DetectionId = 'disable' | 'investigate' | 'monitor';
export type StaffActionId = 'alt-channel' | 'managers' | 'wait';

export interface Module2Decisions {
  /** Not scored — remembered so the incident can refer back to it. */
  prediction: PredictionId | null;
  detection: DetectionId | null;
  /** Exactly two of `PRIORITY_ACTIONS`. */
  priorities: string[];
  staffAction: StaffActionId | null;
  /** Service ids, in the order the learner chose to restore them. */
  recoveryOrder: string[];
  /** Times a service was chosen before something it depends on was back. */
  recoveryMissteps: number;
}

export const initialDecisions: Module2Decisions = {
  prediction: null,
  detection: null,
  priorities: [],
  staffAction: null,
  recoveryOrder: [],
  recoveryMissteps: 0,
};

/* ── Fixed facts about the two runs ───────────────────────────────────────── */

/** Minutes past midnight, so elapsed time is arithmetic rather than string work. */
const ACCESS_AT = 8 * 60 + 51; // 08:51 — the same moment in both runs
const ALERT_AT = 9 * 60 + 18; // 09:18 — only run 2 has anyone watching

export const RUN1_FACTS = {
  detectedAt: '10:31',
  detectionDelayLabel: 'Nearly 2 hours after the attacker got in',
  dwellMinutes: 100,
  systemsAffected: 4,
  systemsTotal: 5,
  dataExposedGb: 3.8,
  containment: 'None — the attacker moved freely across the organisation.',
  response: 'Unstructured',
  recoveryReadiness: 'Untested',
  disruptionDays: 11,
  criticalDownDays: 6,
};

export function formatClock(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} minutes`;
  if (m === 0) return h === 1 ? '1 hour' : `${h} hours`;
  return `${h}h ${m}m`;
}

/* ── The response decision ────────────────────────────────────────────────── */

interface DetectionProfile {
  containedAt: number;
  systemsAffected: number;
  dataExposedGb: number;
  responsePoints: number;
}

const DETECTION_PROFILE: Record<DetectionId, DetectionProfile> = {
  disable: { containedAt: 9 * 60 + 26, systemsAffected: 2, dataExposedGb: 0.2, responsePoints: 3 },
  investigate: { containedAt: 9 * 60 + 41, systemsAffected: 3, dataExposedGb: 0.6, responsePoints: 2 },
  monitor: { containedAt: 10 * 60 + 16, systemsAffected: 4, dataExposedGb: 1.9, responsePoints: 1 },
};

/** Used before the learner has decided — the alert exists either way. */
const UNDECIDED: DetectionProfile = DETECTION_PROFILE.investigate;

const STAFF_POINTS: Record<StaffActionId, number> = {
  'alt-channel': 2,
  managers: 1,
  wait: 0,
};

/* ── Recovery ─────────────────────────────────────────────────────────────── */

export interface RecoveryReview {
  /** Services placed before something they depend on. */
  violations: { id: string; label: string; missing: string[] }[];
  /** How far the priority services slipped down the order. */
  misplacement: number;
  /** Everything ordered, dependencies respected. */
  clean: boolean;
}

/**
 * Reviews a restore order against the dependencies and the organisation's own
 * documented priorities. It reports rather than marks: the comparison screen
 * explains what the order would have meant, it does not award a grade.
 */
export function reviewRecoveryOrder(order: string[]): RecoveryReview {
  const position = new Map(order.map((id, i) => [id, i]));
  const violations: RecoveryReview['violations'] = [];

  for (const service of RECOVERY_SERVICES) {
    const at = position.get(service.id);
    if (at === undefined) continue;

    const missing = service.requires.filter((dep) => {
      const depAt = position.get(dep);
      return depAt === undefined || depAt > at;
    });

    if (missing.length > 0) {
      violations.push({
        id: service.id,
        label: service.label,
        missing: missing.map(
          (dep) => RECOVERY_SERVICES.find((s) => s.id === dep)?.label ?? dep,
        ),
      });
    }
  }

  let misplacement = 0;
  for (const id of ['customers', 'finance', 'payroll']) {
    const at = position.get(id);
    if (at === undefined) continue;
    misplacement += Math.max(0, at - RECOVERY_IDEAL_ORDER.indexOf(id));
  }

  return {
    violations,
    misplacement,
    clean: violations.length === 0 && order.length === RECOVERY_SERVICES.length,
  };
}

/* ── The live incident, as the learner is changing it ─────────────────────── */

/**
 * The points in run two where the learner can see the incident stand.
 *
 * The status panel reads two of these at once — where the incident is now, and
 * where it was at the previous point — so a decision can show its own effect
 * ("0.2 GB → 0.8 GB") without anything having to remember what it used to say.
 */
export type Checkpoint = 'compromise' | 'restricted' | 'alert' | 'contained' | 'prioritised' | 'recovered';

/** In order, so a test can walk the incident the way the learner does. */
export const CHECKPOINTS: Checkpoint[] = [
  'compromise',
  'restricted',
  'alert',
  'contained',
  'prioritised',
  'recovered',
];

export type AccessState = 'active' | 'restricted' | 'closed';
export type RecoveryState = 'at-risk' | 'protected' | 'ready';

export interface IncidentMetrics {
  access: AccessState;
  systemsAffected: number;
  systemsTotal: number;
  dataExposedGb: number;
  /** Null while the attacker is still in: there is no total yet. */
  dwellMinutes: number | null;
  recovery: RecoveryState;
}

/**
 * The containment arithmetic, in one place.
 *
 * Both the live panel and the final outcome read it, so what the learner
 * watches change during the incident is the same number they are shown at the
 * end — they cannot drift apart.
 */
function containment(decisions: Module2Decisions) {
  const profile = decisions.detection ? DETECTION_PROFILE[decisions.detection] : UNDECIDED;
  const has = (id: string) => decisions.priorities.includes(id);

  let containedAt = profile.containedAt;
  let systemsAffected = profile.systemsAffected;
  let dataExposedGb = profile.dataExposedGb;

  if (has('isolate')) systemsAffected = Math.max(1, systemsAffected - 1);
  if (has('shutdown')) systemsAffected = Math.max(1, systemsAffected - 1);

  if (has('credentials') && decisions.detection !== 'disable') {
    containedAt = Math.max(ALERT_AT + 4, containedAt - 6);
    dataExposedGb = Math.max(0.1, round1(dataExposedGb - 0.2));
  }

  return { containedAt, systemsAffected, dataExposedGb: round1(dataExposedGb) };
}

/** Where the incident stands at one point in run two. */
export function metricsAt(decisions: Module2Decisions, at: Checkpoint): IncidentMetrics {
  const total = RUN1_FACTS.systemsTotal;
  const settled = containment(decisions);

  switch (at) {
    /* The attacker is in, and nothing has been noticed yet. */
    case 'compromise':
      return {
        access: 'active',
        systemsAffected: 1,
        systemsTotal: total,
        dataExposedGb: 0,
        dwellMinutes: null,
        recovery: 'protected',
      };

    /* Least privilege has already decided how far this can go. */
    case 'restricted':
      return {
        access: 'restricted',
        systemsAffected: 1,
        systemsTotal: total,
        dataExposedGb: 0.1,
        dwellMinutes: null,
        recovery: 'protected',
      };

    /* Monitoring has raised it. Nobody has decided anything yet. */
    case 'alert':
      return {
        access: 'restricted',
        systemsAffected: 1,
        systemsTotal: total,
        dataExposedGb: 0.2,
        dwellMinutes: null,
        recovery: 'protected',
      };

    /* The response decision has landed and the attacker is out. */
    case 'contained': {
      const profile = decisions.detection ? DETECTION_PROFILE[decisions.detection] : UNDECIDED;
      return {
        access: 'closed',
        systemsAffected: profile.systemsAffected,
        systemsTotal: total,
        dataExposedGb: round1(profile.dataExposedGb),
        dwellMinutes: profile.containedAt - ACCESS_AT,
        recovery: 'protected',
      };
    }

    /* The two immediate actions have had their effect. */
    case 'prioritised':
      return {
        access: 'closed',
        systemsAffected: settled.systemsAffected,
        systemsTotal: total,
        dataExposedGb: settled.dataExposedGb,
        dwellMinutes: settled.containedAt - ACCESS_AT,
        recovery: decisions.priorities.includes('backups') ? 'ready' : 'protected',
      };

    /* Services are coming back from a copy that was never reachable. */
    case 'recovered':
      return {
        access: 'closed',
        systemsAffected: settled.systemsAffected,
        systemsTotal: total,
        dataExposedGb: settled.dataExposedGb,
        dwellMinutes: settled.containedAt - ACCESS_AT,
        recovery: 'ready',
      };
  }
}

export const ACCESS_LABEL: Record<AccessState, string> = {
  active: 'Active',
  restricted: 'Restricted',
  closed: 'Closed',
};

export const RECOVERY_LABEL: Record<RecoveryState, string> = {
  'at-risk': 'At risk',
  protected: 'Protected',
  ready: 'Ready',
};

/* ── The outcome ──────────────────────────────────────────────────────────── */

export interface Module2Outcome {
  /** When the organisation knew something was wrong. */
  detectedAt: string;
  detectionDelayMinutes: number;
  /** When the attacker lost their way in. */
  containedAt: string;
  dwellMinutes: number;
  systemsAffected: number;
  systemsTotal: number;
  dataExposedGb: number;
  containment: string;
  response: string;
  recoveryReadiness: string;
  disruptionDays: number;
  criticalDownDays: number;
  /** Which environments held, for the containment picture. */
  held: string[];
  /** Plain-language lines explaining *why* the result looks like this. */
  notes: string[];
  /** True once every decision that feeds the numbers has been made. */
  complete: boolean;
}

export function computeOutcome(decisions: Module2Decisions): Module2Outcome {
  const { detection, priorities, staffAction, recoveryOrder } = decisions;
  const profile = detection ? DETECTION_PROFILE[detection] : UNDECIDED;
  const has = (id: string) => priorities.includes(id);
  const notes: string[] = [];

  /* Containment ---------------------------------------------------------- */

  /* The same arithmetic the live panel showed during the incident. */
  const { containedAt, systemsAffected, dataExposedGb } = containment(decisions);

  if (detection === 'disable') {
    notes.push('Disabling the account on the alert cut the attacker off eight minutes after it was raised.');
  } else if (detection === 'investigate') {
    notes.push('Investigating first cost about twenty minutes, and produced a clearer picture of what had happened.');
  } else if (detection === 'monitor') {
    notes.push('Watching rather than acting gave the attacker almost another hour inside.');
  }

  if (has('isolate')) {
    notes.push('Isolating the affected devices stopped the disruption spreading beyond them.');
  }

  if (has('credentials')) {
    notes.push(
      detection === 'disable'
        ? 'With the account already disabled, the credentials work went further — other sessions were revoked too.'
        : 'Resetting the affected sign-ins closed the attacker’s access sooner than it would have closed on its own.',
    );
  }

  if (has('shutdown')) {
    notes.push('Shutting everything down did limit the damage — and took down services that were still working, along with some of the evidence.');
  }

  /* Response ------------------------------------------------------------- */

  let responsePoints = profile.responsePoints;
  if (has('evidence')) responsePoints += 1;
  if (has('staff')) responsePoints += 1;
  if (has('shutdown')) responsePoints -= 1;
  if (staffAction) responsePoints += STAFF_POINTS[staffAction];

  if (has('evidence')) {
    notes.push('Preserving evidence early meant the organisation could say what had happened, and to whose information.');
  } else {
    /*
     * Phrased as what happened in the run, not as an instruction the learner
     * missed. Every line in this list has to be something their decisions
     * actually caused — naming actions they did not take would turn the closing
     * screen into a list of omissions.
     */
    notes.push(
      'Some questions about exactly what was taken stayed open for longer, because the first two actions went elsewhere.',
    );
  }

  if (has('staff')) {
    notes.push('Warning staff quickly stopped people working on files they should have left alone.');
  }

  if (staffAction === 'alt-channel') {
    notes.push('One clear message on the agreed channel meant 320 people had the same instructions within twenty minutes.');
  } else if (staffAction === 'managers') {
    notes.push('Briefing through managers reached most people, but two teams worked from a different version of the instructions.');
  } else if (staffAction === 'wait') {
    notes.push('Waiting for email to come back before briefing staff left people guessing, and some kept using affected systems.');
  }

  /* Recovery ------------------------------------------------------------- */

  const review = reviewRecoveryOrder(recoveryOrder);
  /*
   * Missteps are services the learner reached for before their dependencies
   * were back. The recovery exercise refuses them rather than letting them
   * happen, so they cost thinking time on the day rather than a repeated
   * restore — a smaller price than a violation that actually went ahead.
   */
  let disruptionDays =
    3 +
    review.violations.length * 0.8 +
    review.misplacement * 0.5 +
    decisions.recoveryMissteps * 0.25;
  if (has('backups')) {
    disruptionDays -= 0.5;
    notes.push('Confirming the backups were out of reach early meant recovery started from a known-good copy.');
  } else {
    disruptionDays += 1;
    notes.push('Recovery opened with the backups being verified under pressure, which cost time at the start.');
  }
  if (has('shutdown')) disruptionDays += 2;
  /*
   * Floor and ceiling, both for the same reason: this organisation has
   * separated backups it has actually restored from before. A poor restore
   * order costs it days of repeated work — it cannot cost it the eleven days
   * that untested backups and no agreed priorities cost the first one.
   */
  disruptionDays = Math.min(9, Math.max(2, Math.round(disruptionDays * 2) / 2));

  if (review.violations.length > 0) {
    notes.push(
      `The restore order put ${listOf(review.violations.map((v) => v.label))} ahead of ${
        review.violations.length === 1 ? 'something it' : 'things they'
      } depended on, so ${review.violations.length === 1 ? 'it' : 'they'} had to be repeated.`,
    );
  } else if (review.clean) {
    notes.push(
      decisions.recoveryMissteps > 0
        ? 'The restore order respected every dependency in the end, after the team was stopped from bringing a service back before what it depended on.'
        : 'The restore order respected every dependency, so nothing had to be done twice.',
    );
  }

  const criticalDownDays = Math.max(1, Math.round((disruptionDays / 2.5) * 2) / 2);

  return {
    detectedAt: formatClock(ALERT_AT),
    detectionDelayMinutes: ALERT_AT - ACCESS_AT,
    containedAt: formatClock(containedAt),
    dwellMinutes: containedAt - ACCESS_AT,
    systemsAffected,
    systemsTotal: RUN1_FACTS.systemsTotal,
    dataExposedGb: round1(dataExposedGb),
    containment: containmentLabel(systemsAffected, has('isolate')),
    response: responseLabel(responsePoints),
    recoveryReadiness: has('backups') ? 'Protected and tested' : 'Tested, confirmed under pressure',
    disruptionDays,
    criticalDownDays,
    held: heldEnvironments(has('isolate'), has('backups')),
    notes,
    complete:
      detection !== null &&
      priorities.length === 2 &&
      staffAction !== null &&
      recoveryOrder.length === RECOVERY_SERVICES.length,
  };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function containmentLabel(systemsAffected: number, isolated: boolean): string {
  if (systemsAffected <= 1) return 'Held to a single system';
  if (systemsAffected <= 2) return isolated ? 'Contained quickly' : 'Contained';
  if (systemsAffected === 3) return 'Partly contained';
  return 'Contained late';
}

function responseLabel(points: number): string {
  if (points >= 6) return 'Coordinated and fast';
  if (points >= 4) return 'Coordinated';
  if (points >= 2) return 'Workable, but slower';
  return 'Slow to come together';
}

function heldEnvironments(isolated: boolean, backupsProtected: boolean): string[] {
  const held = ['Finance environment', 'HR environment'];
  if (backupsProtected) held.push('Backup infrastructure');
  if (isolated) held.push('The rest of the office network');
  return held;
}

function listOf(items: string[]): string {
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/* ── The comparison table ─────────────────────────────────────────────────── */

export interface ComparisonRow {
  measure: string;
  run1: string;
  run2: string;
}

export function comparisonRows(outcome: Module2Outcome): ComparisonRow[] {
  return [
    {
      measure: 'Detection',
      run1: `${RUN1_FACTS.detectedAt} — only when systems stopped working`,
      run2: `${outcome.detectedAt} — ${formatDuration(outcome.detectionDelayMinutes)} after the attacker got in`,
    },
    {
      measure: 'Time the attacker had inside',
      run1: formatDuration(RUN1_FACTS.dwellMinutes),
      run2: formatDuration(outcome.dwellMinutes),
    },
    {
      measure: 'Attacker movement',
      run1: 'Extensive — files, finance and customer records',
      run2: 'Restricted to one team’s own files',
    },
    {
      measure: 'Data exposure',
      run1: `${RUN1_FACTS.dataExposedGb} GB copied out`,
      run2: `${outcome.dataExposedGb} GB copied out`,
    },
    {
      measure: 'Systems affected',
      run1: `${RUN1_FACTS.systemsAffected} of ${RUN1_FACTS.systemsTotal} — organisation-wide`,
      run2: `${outcome.systemsAffected} of ${outcome.systemsTotal} — ${outcome.containment.toLowerCase()}`,
    },
    {
      measure: 'Incident response',
      run1: 'Unstructured — no plan, no agreed contacts',
      run2: outcome.response,
    },
    {
      measure: 'Recovery',
      run1: 'Prolonged — backups untested, no priorities agreed',
      run2: outcome.recoveryReadiness,
    },
    {
      measure: 'Operational impact',
      run1: `Severe — around ${RUN1_FACTS.disruptionDays} days of disruption`,
      run2: `Reduced — around ${formatDays(outcome.disruptionDays)} of disruption`,
    },
  ];
}

export function formatDays(days: number): string {
  const rounded = Number.isInteger(days) ? String(days) : days.toFixed(1);
  return `${rounded} ${days === 1 ? 'day' : 'days'}`;
}

/** The run 2 timeline, built from what the learner actually did. */
export function run2Timeline(outcome: Module2Outcome, detection: DetectionId | null) {
  return [
    { time: '08:51', label: 'First access attempt blocked', tone: 'good' as const, note: 'The second sign-in check refused it.' },
    { time: '09:06', label: 'Attacker gets in another way', tone: 'bad' as const, note: 'A different account, with limited access.' },
    { time: '09:11', label: 'Movement restricted', tone: 'good' as const, note: 'Finance, admin and backups out of reach.' },
    { time: outcome.detectedAt, label: 'Unusual behaviour detected', tone: 'watch' as const, note: 'Monitoring raises it as an alert.' },
    {
      time: outcome.containedAt,
      label: detection === 'monitor' ? 'Contained after observation' : 'Attacker’s access closed',
      tone: 'good' as const,
      note: `${formatDuration(outcome.dwellMinutes)} inside, not ${formatDuration(RUN1_FACTS.dwellMinutes)}.`,
    },
    { time: 'Same day', label: 'Recovery begins from protected backups', tone: 'good' as const, note: 'Priorities already agreed.' },
  ];
}
