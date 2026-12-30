/**
 * Module 02 — how the incident moves itself along.
 *
 * The shape is Module 01's, and deliberately so: a narrative scene plays its
 * narration, lets its own reveal run alongside it, holds for a breath and then
 * goes on by itself; a scene that asks the learner for something plays its
 * narration and then waits, however long that takes.
 *
 * What Module 02 adds is the second half of a decision. Once a decision is
 * committed the scene is not finished — the learner's personalised consequence
 * appears on screen and the good-practice recording explains the response this
 * scenario would reach for. So a scene here has two possible segments:
 *
 *   setup      the scene as it arrives. Automatic on a narrative scene; on a
 *              gated one it waits, and no recording ending can change that.
 *   resolved   what follows the required interaction. It remains visible while
 *              the learner reads; its recording is feedback, not a navigation
 *              clock.
 *
 * Timing is data, not component code — as in `engine/pacing.ts`. Two rules are
 * not negotiable by that data:
 *
 * 1. A gated scene never leaves on its own until the learner has finished with
 *    it. Nothing here can select, commit or complete anything on their behalf.
 * 2. Passive progression follows actual playback. The milliseconds below are the
 *    reading times used when narration is off, missing or blocked, and the
 *    floors that stop a short recording whipping a scene away before its
 *    picture, reveal or feedback has registered. When a recording is playing,
 *    it — and not a number in this file — decides when the scene is over.
 */

import { DEFAULT_POST_NARRATION_DELAY } from '../../engine/pacing.ts';
import { RUN1_RECOVERY_CHECKS } from './content.ts';
import { cuesFor, SILENT_MAX_GAP_MS } from './cues.ts';
import { FINAL_SCENE_ID, type FlowStage } from './flow.ts';
import { narrationFor, resolutionNarrationFor } from './narration.ts';

/**
 * The pause between a recording ending and the next scene arriving. Module 01's
 * value, because it is the same experience and the same voice.
 */
export const POST_NARRATION_DELAY = DEFAULT_POST_NARRATION_DELAY;

/**
 * How long the last item of a staged reveal is left on screen before the scene
 * may end. The reveals are short; what needs time is reading the thing that
 * arrived last.
 */
const REVEAL_TAIL = 4500;

/** Time for one staged reveal to finish, at 1×. Mirrors `useReveal`. */
const revealMs = (count: number, intervalMs: number) => Math.max(0, count - 1) * intervalMs;

/**
 * How long a cued scene's reveals take when nothing is narrating them.
 *
 * The cue schedule still sets the order and the rhythm with narration off, but
 * the gaps that only exist because somebody is talking are capped — so this is
 * what the muted learner actually waits, and the reading time is built on it
 * rather than on a number that has to be remembered to match.
 */
const silentCueRun = (sceneId: string) => {
  let elapsed = 0;
  let previous = 0;
  for (const cue of cuesFor(sceneId)) {
    elapsed += Math.min((cue - previous) * 1000, SILENT_MAX_GAP_MS);
    previous = cue;
  }
  return Math.round(elapsed);
};

interface SceneTiming {
  /**
   * Reading time for the scene with narration off — and the pace the scene
   * keeps when a recording fails to load.
   */
  readMs: number;
  /** The least time the scene stays on screen once it is automatic. */
  minMs: number;
  /**
   * How long a gated scene holds after its interaction, when nothing further
   * is narrated. Long enough to read what the interaction revealed.
   */
  reviewMs?: number;
  /** Reading time for the resolved segment, with narration off. */
  resolvedReadMs?: number;
  /** The floor for the resolved segment — feedback screens are the tallest. */
  resolvedMinMs?: number;
}

/** Used by any scene the table below does not mention. */
const DEFAULT_TIMING: SceneTiming = { readMs: 9000, minMs: 5500, reviewMs: 6000 };

/**
 * Per scene. The narrative scenes are paced by how much there is to read; the
 * gated ones by how long the thing the learner just uncovered needs.
 */
const SCENE_TIMING: Record<string, SceneTiming> = {
  /* ── The unprepared run ─────────────────────────────────────────────── */

  /* A calm room and five systems to take in before anything goes wrong. */
  opening: { readMs: 8000, minMs: 4500 },
  /* Inspect: an evidence card and the point it makes about monitoring. */
  'initial-access': { readMs: 7000, minMs: 5000, reviewMs: 6000 },
  /* Exploration is manually advanced; retain a generous fallback for metadata consumers. */
  exploration: { readMs: 12000, minMs: 6000 },
  /* A prediction stays changeable while the scene is up, so it holds longest. */
  prediction: { readMs: 8000, minMs: 5000, reviewMs: 7500 },
  /* Inspect: what actually left the organisation. */
  exfiltration: { readMs: 7000, minMs: 5000, reviewMs: 6000 },
  warnings: { readMs: silentCueRun('warnings') + REVEAL_TAIL, minMs: 5500 },
  /* Refresh: four systems fall one at a time, then the ransom note. */
  ransomware: { readMs: revealMs(4, 620) + REVEAL_TAIL, minMs: 5500, reviewMs: 6000 },
  timeline: { readMs: silentCueRun('timeline') + REVEAL_TAIL, minMs: 5500 },
  confusion: { readMs: silentCueRun('confusion') + REVEAL_TAIL, minMs: 6000 },
  /* Begin recovery: six checks, and the one that fails is the lesson. */
  backups: { readMs: revealMs(RUN1_RECOVERY_CHECKS.length, 850) + REVEAL_TAIL, minMs: 5500, reviewMs: 6500 },
  consequences: { readMs: silentCueRun('consequences') + REVEAL_TAIL, minMs: 6500 },
  handover: { readMs: 9500, minMs: 6000 },

  /* ── The managed run ────────────────────────────────────────────────── */

  brief: { readMs: 9500, minMs: 5500 },
  /* Three beats and the note under them, each cued to the voice. */
  compromise: { readMs: silentCueRun('compromise') + REVEAL_TAIL, minMs: 6000 },
  /* Five systems to select, each with its own finding. */
  'limited-access': { readMs: 8500, minMs: 5500, reviewMs: 5500 },
  /* Commit, then the consequence card and the good-practice recording. */
  detection: { readMs: 8500, minMs: 5500, resolvedReadMs: 11000, resolvedMinMs: 6500 },
  /* The tallest feedback in the module: what was prioritised, and what waited. */
  prioritisation: { readMs: 9000, minMs: 5500, resolvedReadMs: 12500, resolvedMinMs: 7000 },
  containment: { readMs: 9500, minMs: 6000 },
  'staff-response': { readMs: 8500, minMs: 5500, resolvedReadMs: 11000, resolvedMinMs: 6500 },
  /* Four dependency decisions, each with an explanation worth reading. */
  recovery: { readMs: 9000, minMs: 5500, resolvedReadMs: 9500, resolvedMinMs: 6000 },

  /* ── Closing ────────────────────────────────────────────────────────── */

  outcome: { readMs: 10000, minMs: 6000 },
  /* The comparison never leaves on its own; the numbers are unused. */
  [FINAL_SCENE_ID]: { readMs: 0, minMs: 0 },
};

export interface ScenePacing {
  /** Which half of the scene is playing. */
  segment: 'setup' | 'resolved';
  /** The recording for this segment, if there is one. */
  narrationAudio?: string;
  /** Reading time when nothing is narrated. `null` waits for the learner. */
  durationMs: number | null;
  /** The least time this segment stays on screen. */
  minVisibleMs: number;
  postNarrationDelayMs: number;
  /** True while the scene will not leave on its own. */
  waitsForLearner: boolean;
}

/**
 * The pace of one scene, given whether its required interaction is finished.
 *
 * Pure and deterministic, and — importantly — it is not told what the learner
 * decided. It cannot be: the good-practice recording is the same for every
 * answer, and the only thing the flow needs to know is whether the learner has
 * finished with the scene.
 */
export function resolveScenePacing(
  stage: FlowStage,
  gateOpen: boolean,
  narrationEnabled = true,
): ScenePacing {
  const timing = SCENE_TIMING[stage.id] ?? DEFAULT_TIMING;
  const setup = narrationFor(stage.id);

  /*
   * The comparison is the end of the module, not a stop on the way through it.
   * It narrates once and then stays: leaving is Replay or Return, and both are
   * the learner's to press.
   */
  if (stage.id === FINAL_SCENE_ID) {
    return {
      segment: 'setup',
      narrationAudio: setup,
      durationMs: null,
      minVisibleMs: 0,
      postNarrationDelayMs: 0,
      waitsForLearner: true,
    };
  }

  /* Exploration is always learner-paced; its narration is independent. */
  if (stage.id === 'exploration') {
    return {
      segment: 'setup',
      narrationAudio: narrationEnabled ? setup : undefined,
      durationMs: null,
      minVisibleMs: 0,
      postNarrationDelayMs: 0,
      waitsForLearner: true,
    };
  }

  /* The prediction never becomes automatic; Lock In owns the transition. */
  if (stage.id === 'prediction') {
    return {
      segment: 'setup',
      narrationAudio: narrationEnabled ? setup : undefined,
      durationMs: null,
      minVisibleMs: 0,
      postNarrationDelayMs: 0,
      waitsForLearner: true,
    };
  }

  /* Waiting for the learner. Narration plays over it and moves nothing. */
  if (stage.gated && !gateOpen) {
    return {
      segment: 'setup',
      narrationAudio: setup,
      durationMs: null,
      minVisibleMs: 0,
      postNarrationDelayMs: 0,
      waitsForLearner: true,
    };
  }

  if (stage.gated) {
    const resolution = resolutionNarrationFor(stage.id);

    /* Feedback is never a navigation clock: Continue owns the transition. */
    if (resolution) {
      return {
        segment: 'resolved',
        narrationAudio: resolution,
        durationMs: null,
        minVisibleMs: 0,
        postNarrationDelayMs: 0,
        waitsForLearner: true,
      };
    }

    /*
     * An inspection or reveal keeps the setup track and waits for Continue.
     * Keeping the same segment means inspecting early never restarts narration.
     */
    return {
      segment: 'setup',
      narrationAudio: setup,
      durationMs: null,
      minVisibleMs: 0,
      postNarrationDelayMs: 0,
      waitsForLearner: true,
    };
  }

  /* A narrative scene: it plays, it breathes, it moves on. */
  return {
    segment: 'setup',
    narrationAudio: setup,
    durationMs: timing.readMs,
    minVisibleMs: timing.minMs,
    postNarrationDelayMs: POST_NARRATION_DELAY,
    waitsForLearner: false,
  };
}
