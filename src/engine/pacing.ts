/**
 * Stage pacing — how the journey moves itself along.
 *
 * The shape of the experience is: watch → pause at a meaningful moment → act →
 * watch again. The straightforward beats of the story (an email arrives, a link
 * is followed, a layer blocks something) play on their own. The journey stops
 * only where the learner has something to decide, add, or take in.
 *
 * Timing is data, not component code. This module supplies the defaults for
 * steps that do not state their own pace, and enforces the one rule that is not
 * negotiable by data: a step the learner has to act on is never played past.
 *
 * Nothing here can change a security outcome — pacing decides *when* a stage is
 * left, never *what* it resolved to.
 */

import type { JourneyStep } from './types';

/**
 * Reading times in milliseconds, matched to how much there is to take in.
 * Deliberately generous: the pause control exists for people who want longer,
 * not as an apology for rushing.
 */
export const READING_TIME = {
  /** One short event — a node lights up and a sentence changes. */
  event: 2800,
  /** A short explanation: a replay result, or the attacker adapting. */
  explanation: 3600,
  /** A result carrying a caveat that has to be read properly. */
  lesson: 4400,
} as const;

/** Natural breathing space after narrated automatic stages. */
export const DEFAULT_POST_NARRATION_DELAY = 900;

/**
 * Kinds that always wait for the learner. A layer is only ever added by a
 * deliberate action, the weakness cards are inspected at the learner's pace,
 * the breach outcome is a reflection point, the exercise instructions are read
 * and then acted on, and the summary, the knowledge check and the completion
 * screen are all the learner's own time.
 */
const ALWAYS_MANUAL: ReadonlySet<JourneyStep['kind']> = new Set([
  'exercise',
  'defence',
  'weaknesses',
  'outcome',
  'summary',
  'quiz',
  'completion',
]);

export interface ResolvedPacing {
  /** `auto` leaves on a timer; `manual` waits for the learner. */
  mode: 'auto' | 'manual';
  /** How long the stage stays on screen. Zero for manual stages. */
  durationMs: number;
  /** Audio that becomes the authoritative stage clock when narration is on. */
  narrationAudio?: string;
  /** Hold after narrated audio ends, before an automatic stage advances. */
  postNarrationDelayMs: number;
  /** True when the learner has something meaningful to do here. */
  requiresInteraction: boolean;
}

/** How long an automatic stage should stay up when the data does not say. */
function defaultDuration(step: JourneyStep): number {
  switch (step.kind) {
    case 'note':
      return step.caveat ? READING_TIME.lesson : READING_TIME.explanation;
    case 'attack':
      return step.caveat || step.interactions.some((i) => i.caveat)
        ? READING_TIME.lesson
        : READING_TIME.event;
    default:
      return READING_TIME.explanation;
  }
}

/**
 * The pace of one stage: manual or automatic, and for how long.
 *
 * Pure and deterministic — the same step always produces the same pacing, so a
 * test can assert the shape of the whole journey without rendering anything.
 */
export function resolveStepPacing(step: JourneyStep): ResolvedPacing {
  const pacing = step.pacing ?? {};

  if (ALWAYS_MANUAL.has(step.kind)) {
    return {
      mode: 'manual',
      durationMs: 0,
      narrationAudio: pacing.narrationAudio,
      postNarrationDelayMs: 0,
      requiresInteraction: true,
    };
  }

  const requiresInteraction = pacing.requiresInteraction ?? false;
  const manual = requiresInteraction || pacing.progression === 'manual';

  if (manual) {
    return {
      mode: 'manual',
      durationMs: 0,
      narrationAudio: pacing.narrationAudio,
      postNarrationDelayMs: 0,
      requiresInteraction: true,
    };
  }

  return {
    mode: 'auto',
    durationMs: pacing.autoplayDuration ?? defaultDuration(step),
    narrationAudio: pacing.narrationAudio,
    postNarrationDelayMs: pacing.narrationAudio
      ? (pacing.pauseAfterNarration ?? DEFAULT_POST_NARRATION_DELAY)
      : 0,
    requiresInteraction: false,
  };
}

/** Every stage the learner has to act on, in journey order. */
export function manualSteps(journey: readonly JourneyStep[]): JourneyStep[] {
  return journey.filter((step) => resolveStepPacing(step).mode === 'manual');
}
