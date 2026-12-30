/**
 * Module 02 — the order of the incident.
 *
 * The whole module is one linear list of scenes. Keeping it here rather than
 * inside the component means the shape of the experience — which scenes exist,
 * where the tone turns, and which ones the learner cannot walk past — is plain
 * data that a test can check without rendering anything.
 */

import type { ShellStep } from '../../components/AppShell';
import type { Checkpoint, Module2Decisions } from './outcome.ts';

export type PhaseId = 'incident' | 'impact' | 'response' | 'recovery' | 'comparison';

export const PHASES: (ShellStep & { id: PhaseId })[] = [
  { id: 'incident', label: 'Incident' },
  { id: 'impact', label: 'Impact' },
  { id: 'response', label: 'Response' },
  { id: 'recovery', label: 'Recovery' },
  { id: 'comparison', label: 'Comparison' },
];

/**
 * Narration speeds for this module, slowest first.
 *
 * A narrower spread than Module 01's: the incident is paced to be watched, and
 * half speed or double speed would both work against that.
 */
export const RATES = [0.75, 1, 1.25, 1.5] as const;

export interface FlowStage {
  id: string;
  part: 'run1' | 'run2' | 'close';
  phase: PhaseId;
  /** Drives the module's colour and weight: calm → urgent → controlled. */
  tone: 'calm' | 'watch' | 'urgent' | 'disrupted' | 'reflective' | 'control';
  /**
   * The scene is learner-controlled: its interaction and any resulting
   * narration must be finished before its in-content Continue can advance it.
   */
  gated?: true;
}

/**
 * The whole module, in order. The tone column is what makes the first run feel
 * like a morning going wrong: the page itself darkens as the incident develops,
 * then settles once the learner is the one making decisions.
 */
export const FLOW: FlowStage[] = [
  { id: 'opening', part: 'run1', phase: 'incident', tone: 'calm' },
  { id: 'initial-access', part: 'run1', phase: 'incident', tone: 'watch', gated: true },
  /* Narrated: the voice walks the account's route and the map follows it. */
  { id: 'exploration', part: 'run1', phase: 'incident', tone: 'watch', gated: true },
  { id: 'prediction', part: 'run1', phase: 'incident', tone: 'watch', gated: true },
  { id: 'exfiltration', part: 'run1', phase: 'incident', tone: 'urgent', gated: true },
  { id: 'warnings', part: 'run1', phase: 'incident', tone: 'urgent' },
  { id: 'ransomware', part: 'run1', phase: 'incident', tone: 'disrupted', gated: true },
  { id: 'timeline', part: 'run1', phase: 'incident', tone: 'disrupted' },
  { id: 'confusion', part: 'run1', phase: 'impact', tone: 'disrupted' },
  { id: 'backups', part: 'run1', phase: 'impact', tone: 'disrupted', gated: true },
  { id: 'consequences', part: 'run1', phase: 'impact', tone: 'reflective' },
  { id: 'handover', part: 'run1', phase: 'impact', tone: 'reflective', gated: true },

  { id: 'brief', part: 'run2', phase: 'response', tone: 'control' },
  { id: 'compromise', part: 'run2', phase: 'response', tone: 'control' },
  { id: 'limited-access', part: 'run2', phase: 'response', tone: 'control', gated: true },
  { id: 'detection', part: 'run2', phase: 'response', tone: 'control', gated: true },
  { id: 'prioritisation', part: 'run2', phase: 'response', tone: 'control', gated: true },
  { id: 'containment', part: 'run2', phase: 'response', tone: 'control' },
  { id: 'staff-response', part: 'run2', phase: 'response', tone: 'control', gated: true },
  { id: 'recovery', part: 'run2', phase: 'recovery', tone: 'control', gated: true },

  { id: 'outcome', part: 'close', phase: 'recovery', tone: 'reflective', gated: true },
  { id: 'comparison', part: 'close', phase: 'comparison', tone: 'reflective' },
];

/**
 * The closing comparison is the end of the module: it carries its own two
 * actions, so the transport is not drawn there.
 */
export const FINAL_SCENE_ID = 'comparison';

/**
 * Where the incident stands on a given run-two scene, and whether that scene
 * just changed it.
 *
 * A decision scene reports one checkpoint before the learner commits and the
 * next one after, which is what lets the status panel show the change at the
 * moment it is caused ("0.2 GB → 0.8 GB") rather than silently redrawing.
 * `from` is set only on the scene that caused the change, so the arrows appear
 * once and then stop following the learner around.
 *
 * Scenes not covered here show no panel: the first run has no measures to
 * report, and the brief has not started the incident yet.
 */
export function checkpointFor(
  sceneId: string,
  decisions: Module2Decisions,
): { at: Checkpoint; from: Checkpoint | null } | null {
  switch (sceneId) {
    case 'compromise':
      return { at: 'compromise', from: null };
    case 'limited-access':
      return { at: 'restricted', from: 'compromise' };
    case 'detection':
      return decisions.detection
        ? { at: 'contained', from: 'alert' }
        : { at: 'alert', from: null };
    case 'prioritisation':
      return decisions.priorities.length === 2
        ? { at: 'prioritised', from: 'contained' }
        : { at: 'contained', from: null };
    case 'containment':
    case 'staff-response':
    case 'recovery':
      return { at: 'prioritised', from: null };
    case 'outcome':
      return { at: 'recovered', from: 'prioritised' };
    default:
      return null;
  }
}
