/**
 * Module 02 — narration assets.
 *
 * Every scene in the incident has a narration slot named after the scene rather
 * than numbered, so the recordings can be produced, re-recorded or reordered
 * without anyone having to work out which file "07" was.
 *
 * There are two kinds of track, and the difference is the whole design:
 *
 *   setup       plays when the scene arrives. On a narrative scene it carries
 *               the story and the scene leaves when it ends; on a scene that
 *               asks the learner for something it sets the decision up and
 *               then stops, leaving the scene where it is.
 *   resolution  plays once a required interaction is genuinely complete. These
 *               are the good-practice recordings: they explain the response
 *               this scenario would reach for, and they are deliberately the
 *               *same whatever the learner chose*. The personalised part of the
 *               feedback — strong choice, reasonable trade-off, risky choice —
 *               is on the screen, where the learner can read it against their
 *               own decision. There is no per-answer audio, and adding any
 *               would mean re-recording three tracks for every wording change.
 *
 * `Module2.tsx` never picks a track itself: `pacing.ts` decides which of the
 * two a scene is currently on, and hands it to the same `usePlayback` hook
 * Module 01 uses.
 */

/** Where Module 02's recordings live, matching Module 01's `/assets` convention. */
export const NARRATION_BASE = '/assets/module2/narration';

/**
 * The recordings are in `public/assets/module2/narration/`. Left as a single
 * switch so the module can be muted wholesale — for a demo without audio, or
 * while a re-record is in progress — without unpicking the map below.
 */
export const NARRATION_READY = true;

/**
 * Scene id → the track that plays when the scene arrives. The ids are the stage
 * ids in `flow.ts`, so a missing entry is a missing recording rather than a
 * broken reference.
 */
export const SCENE_NARRATION: Record<string, string> = {
  /* The incident, as it happens to an unprepared organisation. */
  opening: 'monday-morning.mp3',
  'initial-access': 'unfamiliar-sign-in.mp3',
  exploration: 'attacker-explores.mp3',
  prediction: 'what-happens-next.mp3',
  exfiltration: 'data-leaves.mp3',
  warnings: 'staff-notice.mp3',
  ransomware: 'systems-unavailable.mp3',
  timeline: 'the-real-timeline.mp3',

  /* What the incident costs. */
  confusion: 'no-plan.mp3',
  backups: 'at-least-weve-got-backups.mp3',
  consequences: 'the-weeks-after.mp3',
  handover: 'run-it-again.mp3',

  /* The managed run. Recorded second — the incident comes first. */
  brief: 'what-changed.mp3',
  compromise: 'blocked-then-adapted.mp3',
  'limited-access': 'smaller-reach.mp3',
  detection: 'the-alert.mp3',
  containment: 'contained.mp3',
  'staff-response': 'telling-everyone.mp3',
  recovery: 'what-comes-back-first.mp3',
  outcome: 'what-it-came-to.mp3',

  /* The closing screen. It narrates once and then stays put. */
  comparison: 'same-attack-different-outcome.mp3',
};

/**
 * Scenes deliberately left without a setup recording.
 *
 * `prioritisation` is here because `two-things-now.mp3` was never delivered.
 * The scene is fully readable — the instruction, the six actions and the "2 of
 * 2 chosen" counter are all on screen — so it opens silently rather than
 * borrowing another scene's voice, and its good-practice track still plays once
 * the learner commits. Drop the file in and add the line back to
 * `SCENE_NARRATION` and nothing else needs changing.
 */
export const UNRECORDED_SETUP_SCENES: readonly string[] = ['prioritisation'];

/**
 * Scene id → the track that plays once the scene's required interaction is
 * complete. One per decision, regardless of what the learner decided.
 */
export const RESOLUTION_NARRATION: Record<string, string> = {
  detection: 'the-alert-good-practice.mp3',
  prioritisation: 'two-things-now-good-practice.mp3',
  'staff-response': 'telling-everyone-good-practice.mp3',
  /* Not guidance, but the same shape: it plays once recovery is finished. */
  recovery: 'recovery-complete.mp3',
};

/**
 * The track for one scene, or `undefined` when there is nothing to play.
 *
 * Returning `undefined` rather than a dead path matters: `usePlayback` treats a
 * failed load as a reason to fall back and warn, and a scene with no recording
 * should not fill the console with warnings about a file nobody has made.
 */
export function narrationFor(sceneId: string): string | undefined {
  return trackFor(SCENE_NARRATION[sceneId]);
}

/** The good-practice track for a completed interaction, where there is one. */
export function resolutionNarrationFor(sceneId: string): string | undefined {
  return trackFor(RESOLUTION_NARRATION[sceneId]);
}

function trackFor(file: string | undefined): string | undefined {
  if (!NARRATION_READY || !file) return undefined;
  return `${NARRATION_BASE}/${file}`;
}
