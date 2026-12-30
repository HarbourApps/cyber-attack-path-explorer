/**
 * Icon mapping for node states.
 *
 * Accessibility rule for this app: state is never communicated by colour alone.
 * Every node carries a written label supplied by the scenario ("Link followed",
 * "Password entered", "Blocked", "Not reached") plus a distinct icon shape.
 */

import type { IconName, NodeState } from '../../engine/types';

export const STATE_ICON: Record<NodeState, IconName> = {
  neutral: 'clock',
  active: 'alert',
  compromised: 'cross',
  blocked: 'shield-check',
  detected: 'eye',
  protected: 'lock',
  'not-reached': 'shield',
};
