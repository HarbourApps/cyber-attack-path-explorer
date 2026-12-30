/**
 * The module library's contents.
 *
 * Card copy lives here rather than in the screen so adding a third module is a
 * data change plus one route, and nothing about the library layout has to move.
 */

export type ModuleId = 'email-compromise' | 'ransomware-recovery';

export interface ModuleEntry {
  id: ModuleId;
  /** "01", "02" — the label the card leads with. */
  number: string;
  title: string;
  /** One line: what happens, not what it teaches. */
  hook: string;
  /** Level, duration, format — rendered in that order. */
  meta: [string, string, string];
  status: string;
  /** Which visual family the card belongs to. */
  accent: 'path' | 'incident';
}

export const MODULES: ModuleEntry[] = [
  {
    id: 'email-compromise',
    number: '01',
    title: 'Email Compromise',
    hook: 'A convincing email puts company data at risk.',
    meta: ['All levels', '10–15 minutes', 'Interactive scenario'],
    status: 'Available',
    accent: 'path',
  },
  {
    id: 'ransomware-recovery',
    number: '02',
    title: 'Ransomware & Recovery',
    hook: 'An attacker gets inside an organisation. Can better detection, response and recovery change the outcome?',
    meta: ['All levels', '10–15 minutes', 'Interactive incident simulation'],
    status: 'Available',
    accent: 'incident',
  },
];
