/**
 * Shared control-precedence logic, used by both the baseline attack and the
 * defended campaign so the two can never drift apart.
 *
 * Precedence, highest first:
 *   `blocks`  → the attacker fails here                (preventive / human)
 *   `limits`  → it happens, but yields nothing         (limiting)
 *   `detects` → it still succeeds, but an alert fires  (detective)
 *
 * `detects` never stops an attacker. That separation is the whole point of
 * distinguishing detective controls from preventive ones — and a detective
 * control still fires when a preventive one already won, which is why the
 * resolver reports it separately rather than discarding it.
 */

import type { ControlInteraction, SecurityControl } from './types';

const PRECEDENCE: Record<ControlInteraction['outcome'], number> = {
  blocks: 3,
  limits: 2,
  detects: 1,
};

export interface Resolution {
  /** Interactions that stop the attacker, highest precedence first. */
  stopping: ControlInteraction[];
  /** The detective interaction that fired, if any. */
  detecting?: ControlInteraction;
  /** Controls behind `stopping`, in the same order. */
  actingControls: SecurityControl[];
  detectingControl?: SecurityControl;
}

export function resolveInteractions(
  interactions: readonly ControlInteraction[],
  selectedControlIds: ReadonlySet<string>,
  controlsById: ReadonlyMap<string, SecurityControl>,
): Resolution {
  const active = interactions
    .filter((i) => selectedControlIds.has(i.controlId) && controlsById.has(i.controlId))
    .sort((a, b) => PRECEDENCE[b.outcome] - PRECEDENCE[a.outcome]);

  const stopping = active.filter((i) => i.outcome === 'blocks' || i.outcome === 'limits');
  const detecting = active.find((i) => i.outcome === 'detects');

  return {
    stopping,
    detecting,
    actingControls: stopping
      .map((i) => controlsById.get(i.controlId))
      .filter((c): c is SecurityControl => Boolean(c)),
    detectingControl: detecting ? controlsById.get(detecting.controlId) : undefined,
  };
}
