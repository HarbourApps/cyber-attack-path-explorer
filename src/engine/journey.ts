/**
 * The progressive journey engine.
 *
 * The whole scenario is one continuous story: the attack succeeds, its
 * weaknesses are explained, then each layer is introduced at the point its
 * purpose becomes obvious and immediately replayed so the learner sees exactly
 * what changed.
 *
 * The engine is a pure function of the step index. Layers active at any point
 * are simply the defence steps the learner has already passed, so the same
 * index always produces the same state — no hidden mutation, and every claim on
 * screen can be traced back to a resolved step.
 */

import { resolveInteractions } from './resolve.ts';
import type {
  AttackStepData,
  JourneyStep,
  NodeState,
  Scenario,
  SecurityControl,
} from './types';

export type AttackOutcome =
  /** Nothing active stopped it. */
  | 'succeeded'
  /** A layer stopped it outright. */
  | 'prevented'
  /** It happened, but a layer removed the payoff. */
  | 'limited'
  /** It happened and raised an alert — detection is not prevention. */
  | 'detected';

export interface ResolvedStep {
  step: JourneyStep;
  index: number;
  /** Present for attack steps. */
  outcome?: AttackOutcome;
  /** The layer that changed this step, if any. */
  actingControl?: SecurityControl;
  targetNodeId?: string;
  nodeState?: NodeState;
  stateLabel?: string;
  heading?: string;
  narrative?: string;
  caveat?: string;
  successNote?: string;
}

export interface JourneyState {
  index: number;
  total: number;
  step: JourneyStep;
  resolved: ResolvedStep;
  nodeStates: Record<string, NodeState>;
  nodeLabels: Record<string, string>;
  /** Layers gained so far, in scenario order. */
  activeLayers: SecurityControl[];
  /**
   * Layers introduced so far, counting the one being introduced right now.
   * This is the only progress figure the learner ever sees ("Layer 2 of 5") —
   * internal step counts are an implementation detail.
   */
  layersIntroduced: number;
  /** Path as it stood at the end of the original attack. */
  baselineNodeStates: Record<string, NodeState>;
  baselineNodeLabels: Record<string, string>;
  /** Every step resolved so far — the source of the final summary. */
  history: ResolvedStep[];
}

/** Node state implied by an interaction outcome, unless the data overrides it. */
const DEFAULT_STATE: Record<'blocks' | 'limits' | 'detects', NodeState> = {
  blocks: 'blocked',
  limits: 'protected',
  detects: 'detected',
};

function blankStates(scenario: Scenario) {
  const states: Record<string, NodeState> = {};
  for (const node of scenario.nodes) states[node.id] = 'neutral';
  return states;
}

/**
 * Resolves the journey up to and including `index`.
 *
 * A defence step activates its layer for every step *after* it, which is what
 * makes the replay immediately following it show the change.
 */
export function resolveJourney(scenario: Scenario, index: number): JourneyState {
  const steps = scenario.journey;
  const clamped = Math.max(0, Math.min(index, steps.length - 1));
  const controlsById = new Map(scenario.controls.map((c) => [c.id, c]));

  let nodeStates = blankStates(scenario);
  let nodeLabels: Record<string, string> = {};
  let baselineNodeStates = blankStates(scenario);
  let baselineNodeLabels: Record<string, string> = {};

  const active = new Set<string>();
  const history: ResolvedStep[] = [];
  let layersIntroduced = 0;

  for (let i = 0; i <= clamped; i++) {
    const step = steps[i];

    if (step.resetsPath) {
      nodeStates = blankStates(scenario);
      nodeLabels = {};
    }

    switch (step.kind) {
      case 'attack': {
        const resolved = resolveAttack(step, active, controlsById);
        nodeStates[step.targetNodeId] = resolved.nodeState!;
        nodeLabels[step.targetNodeId] = resolved.stateLabel!;
        history.push({ ...resolved, index: i });
        break;
      }

      case 'note': {
        if (step.nodeEffect) {
          nodeStates[step.nodeEffect.nodeId] = step.nodeEffect.state;
          nodeLabels[step.nodeEffect.nodeId] = step.nodeEffect.label;
        }
        history.push({
          step,
          index: i,
          heading: step.heading,
          narrative: step.narrative,
          caveat: step.caveat,
        });
        break;
      }

      case 'defence': {
        // The layer only counts from the *next* step onwards: the learner has
        // to press the action before the replay can show anything different.
        if (i < clamped) active.add(step.controlId);
        layersIntroduced++;
        history.push({ step, index: i });
        break;
      }

      case 'outcome': {
        if (step.snapshotAs === 'baseline') {
          baselineNodeStates = { ...nodeStates };
          baselineNodeLabels = { ...nodeLabels };
        }
        history.push({ step, index: i, heading: step.heading, narrative: step.narrative });
        break;
      }

      default:
        history.push({ step, index: i });
    }
  }

  return {
    index: clamped,
    total: steps.length,
    step: steps[clamped],
    resolved: history[history.length - 1],
    nodeStates,
    nodeLabels,
    activeLayers: scenario.controls.filter((c) => active.has(c.id)),
    layersIntroduced,
    baselineNodeStates,
    baselineNodeLabels,
    history,
  };
}

function resolveAttack(
  step: AttackStepData,
  active: ReadonlySet<string>,
  controlsById: ReadonlyMap<string, SecurityControl>,
): ResolvedStep {
  const { stopping, detecting, actingControls, detectingControl } = resolveInteractions(
    step.interactions,
    active,
    controlsById,
  );

  if (stopping.length > 0) {
    const primary = stopping[0];
    return {
      step,
      index: 0,
      outcome: primary.outcome === 'blocks' ? 'prevented' : 'limited',
      actingControl: actingControls[0],
      targetNodeId: step.targetNodeId,
      nodeState: primary.nodeState ?? DEFAULT_STATE[primary.outcome],
      stateLabel: primary.stateLabel,
      heading: primary.heading,
      narrative: primary.explanation,
      caveat: primary.caveat,
      successNote: step.successNote,
    };
  }

  // Nothing stopped it. A detective layer may still have noticed.
  if (detecting) {
    return {
      step,
      index: 0,
      outcome: 'detected',
      actingControl: detectingControl,
      targetNodeId: step.targetNodeId,
      nodeState: detecting.nodeState ?? DEFAULT_STATE.detects,
      stateLabel: detecting.stateLabel,
      heading: detecting.heading,
      narrative: detecting.explanation,
      caveat: detecting.caveat,
    };
  }

  return {
    step,
    index: 0,
    outcome: 'succeeded',
    targetNodeId: step.targetNodeId,
    nodeState: step.successNodeState,
    stateLabel: step.successStateLabel,
    heading: step.heading,
    narrative: step.narrative,
    caveat: step.caveat,
  };
}

/** One row of the closing summary. */
export interface LayerResult {
  control: SecurityControl;
  /** What the attacker tried, e.g. "Original phishing attempt". */
  event: string;
  /** What happened to it, e.g. "Blocked". */
  stateLabel: string;
  outcome: AttackOutcome;
  lesson: string;
}

/**
 * What each layer actually did, read straight out of the resolved journey.
 * A layer that never changed an outcome produces no row, so nothing on the
 * summary can claim credit for an event it did not affect.
 */
export function summariseLayers(state: JourneyState): LayerResult[] {
  const rows: LayerResult[] = [];
  const seen = new Set<string>();

  for (const resolved of state.history) {
    if (resolved.step.kind !== 'attack') continue;
    if (!resolved.actingControl || !resolved.outcome) continue;
    if (resolved.outcome === 'succeeded') continue;
    if (seen.has(resolved.actingControl.id)) continue;

    seen.add(resolved.actingControl.id);
    rows.push({
      control: resolved.actingControl,
      event: resolved.step.eventLabel,
      stateLabel: resolved.stateLabel ?? '',
      outcome: resolved.outcome,
      lesson: resolved.actingControl.lesson,
    });
  }

  return rows;
}
