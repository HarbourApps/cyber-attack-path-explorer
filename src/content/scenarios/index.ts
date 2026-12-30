/**
 * Scenario registry.
 *
 * To add a scenario:
 *   1. Create a new file next to `harbourAccountancy.ts` exporting a `Scenario`.
 *   2. Import it here and push it into `scenarios`.
 *   3. Remove the matching entry from `comingSoonScenarios` if it had one.
 *
 * No UI component needs to change — the screens all render from scenario data.
 */

import type { ComingSoonScenario, Scenario } from '../../engine/types';
import { harbourAccountancy } from './harbourAccountancy';

export const scenarios: Scenario[] = [harbourAccountancy];

export const defaultScenario: Scenario = harbourAccountancy;

export function getScenario(id: string): Scenario | undefined {
  return scenarios.find((s) => s.id === id);
}

/** Listed in the scenario picker so learners can see where this is going. */
export const comingSoonScenarios: ComingSoonScenario[] = [
  {
    id: 'invoice-fraud',
    organisation: 'Meridian Building Supplies',
    attackName: 'Invoice redirection fraud',
    summary:
      'A supplier emails to say their bank details have changed. The payment run is on Friday.',
    icon: 'email',
  },
  {
    id: 'ransomware',
    organisation: 'Northfield Dental Practice',
    attackName: 'Ransomware via remote access',
    summary:
      'A remote access tool is left exposed with a reused password, and backups have never been tested.',
    icon: 'laptop',
  },
  {
    id: 'lost-device',
    organisation: 'Calder Care Services',
    attackName: 'Lost unencrypted laptop',
    summary:
      'A care worker\'s laptop is stolen from a car. It holds resident records and is not encrypted.',
    icon: 'lock',
  },
];

export const DISCLAIMER =
  'Attack Path Explorer uses simplified scenarios to demonstrate real cyber security principles. Real incidents may involve additional systems, controls and attack techniques. All organisations, people, events and timestamps shown here are fictional.';
