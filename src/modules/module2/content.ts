/**
 * Module 02 — Ransomware & Recovery: the scenario itself.
 *
 * Everything the learner reads lives here so the stage components stay about
 * behaviour rather than about wording. Meadowbank Services, its staff, its
 * systems and every timestamp below are fictional.
 *
 * The two runs are deliberately the *same* attack. What differs is what the
 * organisation had in place beforehand, and what the learner decides during it.
 */

import type { IconName, StageMedia } from '../../engine/types';

export const ORG = {
  name: 'Meadowbank Services',
  sector: 'Regional support services',
  headcount: '320 staff',
  detail: 'Runs facilities, payroll and customer support contracts for local organisations.',
};

/* ── Scene illustrations ──────────────────────────────────────────────────── */

/**
 * The moments in the incident where a picture carries something the interface
 * cannot: people working, people worrying, an organisation stopping, and — in
 * the managed run — the same people working to a plan.
 *
 * Not every scene has one, on purpose. The evidence, the alerts, the attack map,
 * the timeline and every decision screen are interface. A photograph beside them
 * would be decoration competing with the thing the learner is meant to be
 * reading, so those scenes stay deliberately image-free.
 *
 * A slot may still carry no `media`, in which case the scene renders the same
 * frame holding a quiet label, using the identical components Module 01 uses for
 * its own unshot stages. Adding the picture is one `media` entry: the layout
 * does not move, because the frame was already the right shape.
 */
export interface SceneImageSlot {
  /** What the illustration has to show. This is the brief, not alt text. */
  label: string;
  icon: IconName;
  /** The shape the artwork will occupy, in intrinsic pixels. */
  width: number;
  height: number;
  /** Supply this and the real picture replaces the placeholder. */
  media?: StageMedia;
}

/** Where Module 02's artwork lives, matching the narration folder beside it. */
const IMAGES = '/assets/module2';

/*
 * Every asset is 1536 × 1024 except the unprepared-response photograph, which is
 * 1448 × 1086. The figure takes its shape from these numbers and the image is
 * drawn with `object-fit: contain`, so declaring the true intrinsic size is what
 * keeps each picture whole — nothing is ever cropped, and nothing letterboxes.
 */
export const SCENE_IMAGES: Record<string, SceneImageSlot> = {
  opening: {
    label: 'A normal Monday at Meadowbank',
    icon: 'users',
    width: 1536,
    height: 1024,
    media: {
      src: `${IMAGES}/opening-normal-monday.png`,
      alt: 'An open-plan office on an ordinary Monday morning. Staff work at their desks, one takes a call through a headset, daylight comes through the blinds. Nothing suggests anything is wrong.',
      width: 1536,
      height: 1024,
      tone: 'neutral',
      /* The first picture in the module, and above the fold on the first scene. */
      eager: true,
    },
  },
  exploration: {
    label: 'Priya works on, unaware her account is in use',
    icon: 'employee',
    width: 1536,
    height: 1024,
    media: {
      src: `${IMAGES}/exploration-unaware-employee.png`,
      alt: 'An employee working steadily at a two-monitor desk, seen from behind. She is absorbed in an ordinary spreadsheet and has no idea her account is being used by someone else at the same time.',
      width: 1536,
      height: 1024,
      tone: 'watch',
    },
  },
  warnings: {
    label: 'Staff realising something is wrong',
    icon: 'message',
    width: 1536,
    height: 1024,
    media: {
      src: `${IMAGES}/warnings-staff-notice.png`,
      alt: 'Three colleagues gathered around one monitor, leaning in and looking puzzled. The first human sign that something is wrong is people asking each other, not an alert.',
      width: 1536,
      height: 1024,
      tone: 'watch',
    },
  },
  ransomware: {
    label: 'The organisation stops working',
    icon: 'alert',
    width: 1536,
    height: 1024,
    media: {
      src: `${IMAGES}/ransomware-work-stops.png`,
      alt: 'The same office with the work stopped. People stand away from their desks, one is on the phone, another is unplugging a machine, and the monitors are dark.',
      width: 1536,
      height: 1024,
      tone: 'bad',
    },
  },
  confusion: {
    label: 'Trying to coordinate without a plan',
    icon: 'users',
    width: 1448,
    height: 1086,
    media: {
      src: `${IMAGES}/confusion-response-unprepared.png`,
      alt: 'Seven people crowded around one end of a meeting table, talking over each other with phones in their hands. The whiteboard behind them is blank and nobody is visibly leading.',
      width: 1448,
      height: 1086,
      tone: 'bad',
    },
  },
  backups: {
    label: 'Recovery proves harder than expected',
    icon: 'archive',
    width: 1536,
    height: 1024,
    media: {
      src: `${IMAGES}/backups-recovery-unprepared.png`,
      alt: 'Three people crowded into a cramped comms room. One crouches at a laptop plugged into a cluttered rack, another holds her head in her hands. The restore is not going as expected.',
      width: 1536,
      height: 1024,
      tone: 'bad',
    },
  },

  /* ── The managed run ────────────────────────────────────────────────────── */

  brief: {
    label: 'The same organisation, twelve months on',
    icon: 'shield-check',
    width: 1536,
    height: 1024,
    media: {
      src: `${IMAGES}/brief-prepared-organisation.png`,
      alt: 'The same office twelve months later, working calmly. On the wall beside the desks is a noticeboard headed “Incident Response Plan”, with contact details and a printed process pinned next to it.',
      width: 1536,
      height: 1024,
      tone: 'good',
    },
  },
  compromise: {
    label: 'An approval prompt nobody expected',
    icon: 'lock',
    width: 1536,
    height: 1024,
    media: {
      src: `${IMAGES}/compromise-approval-prompt.png`,
      alt: 'A desk seen close up. One hand stays on the keyboard while the other reaches for a phone showing a sign-in approval prompt with Approve and Deny buttons — a request the person at the desk did not make.',
      width: 1536,
      height: 1024,
      tone: 'watch',
    },
  },
  containment: {
    label: 'A response that follows an agreed process',
    icon: 'sliders',
    width: 1536,
    height: 1024,
    media: {
      src: `${IMAGES}/containment-response-prepared.png`,
      alt: 'The same people as the unprepared run, now seated around a table while one person leads from a whiteboard listing contain, respond, recover and prepare. A printed plan lies open on the table.',
      width: 1536,
      height: 1024,
      tone: 'good',
    },
  },
  outcome: {
    label: 'Recovery from prepared systems',
    icon: 'archive',
    width: 1536,
    height: 1024,
    media: {
      src: `${IMAGES}/outcome-recovery-prepared.png`,
      alt: 'The same comms room, now orderly. One person works through a printed recovery plan on a clipboard while a colleague reconnects tidy cabling at the rack, in daylight rather than under a work lamp.',
      width: 1536,
      height: 1024,
      tone: 'good',
    },
  },
};

/* ── Systems ──────────────────────────────────────────────────────────────── */

export type SystemStatus =
  | 'operational'
  | 'degraded'
  | 'unavailable'
  | 'isolated'
  | 'protected'
  | 'restricted'
  | 'affected';

export interface SystemDef {
  id: string;
  label: string;
  icon: IconName;
  /** What it does, in the words a non-technical colleague would use. */
  purpose: string;
}

export const CORE_SYSTEMS: SystemDef[] = [
  {
    id: 'email',
    label: 'Email',
    icon: 'email',
    purpose: 'How staff communicate with customers.',
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: 'database',
    purpose: 'Invoices, payments and financial records.',
  },
  {
    id: 'customers',
    label: 'Customer Records',
    icon: 'users',
    purpose: 'Customer and service information for around 4,000 people.',
  },
  {
    id: 'shared',
    label: 'Shared Drive',
    icon: 'archive',
    purpose: 'Shared working files used across teams.',
  },
  {
    id: 'payroll',
    label: 'Payroll',
    icon: 'server',
    purpose: 'Salary and employee payment information.',
  },
];

/**
 * The opening board is orientation, not a control the learner operates, so the
 * one line explaining each system is simply always on screen. Passing the
 * purposes as notes keeps every other board in the module exactly as it was.
 */
export const SYSTEM_PURPOSES: Record<string, string> = Object.fromEntries(
  CORE_SYSTEMS.map((system) => [system.id, system.purpose]),
);

/** The morning before anything happens. */
export const CALM_STATUS: Record<string, SystemStatus> = {
  email: 'operational',
  finance: 'operational',
  customers: 'operational',
  shared: 'operational',
  payroll: 'operational',
};

export const WARNING_STATUS: Record<string, SystemStatus> = {
  email: 'operational',
  finance: 'degraded',
  customers: 'degraded',
  shared: 'degraded',
  payroll: 'operational',
};

export const RANSOM_STATUS: Record<string, SystemStatus> = {
  email: 'operational',
  finance: 'unavailable',
  customers: 'unavailable',
  shared: 'unavailable',
  payroll: 'unavailable',
};

/* ── Run 1: the attacker's route ──────────────────────────────────────────── */

export interface AccessNodeDef {
  id: string;
  label: string;
  icon: IconName;
  /** Fictional simulation time this node was reached. */
  time: string;
  /** What the learner finds when they look at this node. */
  finding: { title: string; lines: string[]; note?: string };
}

export const RUN1_PATH: AccessNodeDef[] = [
  {
    id: 'account',
    label: 'Employee account',
    icon: 'employee',
    time: '08:51',
    finding: {
      title: "Priya Raman's account",
      lines: [
        'Signed in successfully from an unrecognised device.',
        'Mailbox opened and searched for the words "invoice", "bank" and "password".',
        'No second check was required to sign in.',
      ],
      note: 'Priya is at her desk. She has no idea anyone else is signed in as her.',
    },
  },
  {
    id: 'shared',
    label: 'Shared files',
    icon: 'archive',
    time: '09:04',
    finding: {
      title: 'Shared drive',
      lines: [
        '1,240 files opened in eleven minutes.',
        'Folders browsed that Priya has never opened before.',
        'No limit on what her account was allowed to reach.',
      ],
      note: 'Nobody at Meadowbank is looking at file activity, so nothing here was noticed.',
    },
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: 'database',
    time: '09:17',
    finding: {
      title: 'Finance system',
      lines: [
        'Supplier bank details, payment runs and this year’s accounts opened.',
        'Access granted because everyone in the finance team shares one permission group.',
        'Documents copied to the attacker’s own storage.',
      ],
    },
  },
  {
    id: 'customers',
    label: 'Customer records',
    icon: 'users',
    time: '09:31',
    finding: {
      title: 'Customer records',
      lines: [
        'Contact details, service histories and support notes exported.',
        'Around 4,000 people’s records included.',
        'The export looked like ordinary reporting activity.',
      ],
    },
  },
];

export const SIGN_IN_EVIDENCE = {
  title: 'Sign-in at 08:51',
  rows: [
    { label: 'Account', value: 'Priya Raman — Finance Assistant' },
    { label: 'Device', value: 'Not seen on this account before', flag: 'unusual' as const },
    { label: 'Location', value: '620 miles from Priya’s usual sign-ins', flag: 'unusual' as const },
    { label: 'Time', value: '08:51, Monday' },
    { label: 'Result', value: 'Signed in successfully', flag: 'unusual' as const },
    { label: 'Extra check required', value: 'None', flag: 'unusual' as const },
  ],
  note: 'Meadowbank collects sign-in records, but nobody reviews them. The event sits in a log and nothing happens.',
};

export const EXFIL_EVIDENCE = {
  title: 'Outbound transfer at 09:46',
  rows: [
    { label: 'Volume', value: '3.8 GB', flag: 'unusual' as const },
    { label: 'Destination', value: 'A file-sharing service the organisation does not use', flag: 'unusual' as const },
    { label: 'Duration', value: '22 minutes' },
    { label: 'Contents', value: 'Finance records, customer details, HR documents', flag: 'unusual' as const },
    { label: 'Result', value: 'Completed', flag: 'unusual' as const },
  ],
  note: 'Nothing has been encrypted yet. The information has simply been copied out of the organisation.',
};

/* ── Staff messages ───────────────────────────────────────────────────────── */

export interface StaffMessage {
  id: string;
  time: string;
  author: string;
  role: string;
  text: string;
  tone?: 'normal' | 'worried' | 'calm' | 'action';
}

export const RUN1_WARNINGS: StaffMessage[] = [
  {
    id: 'w1',
    time: '10:18',
    author: 'Ruth Kavanagh',
    role: 'Head of Finance',
    text: 'Is anyone else having trouble opening the finance drive?',
  },
  {
    id: 'w2',
    time: '10:24',
    author: 'Priya Raman',
    role: 'Finance Assistant',
    text: 'My files suddenly have strange names.',
    tone: 'worried',
  },
  {
    id: 'w3',
    time: '10:27',
    author: 'Joel Whitfield',
    role: 'Customer Services',
    text: "The customer system isn't responding.",
    tone: 'worried',
  },
  {
    id: 'w4',
    time: '10:29',
    author: 'Aisha Bello',
    role: 'IT Support',
    text: 'Getting the same reports from three teams. Looking into it now.',
    tone: 'worried',
  },
];

export const RUN1_CONFUSION: StaffMessage[] = [
  {
    id: 'c1',
    time: '10:36',
    author: 'Mark Ellery',
    role: 'Operations Manager',
    text: 'Should everybody restart their computers?',
  },
  {
    id: 'c2',
    time: '10:38',
    author: 'Joel Whitfield',
    role: 'Customer Services',
    text: 'Who are we supposed to contact?',
  },
  {
    id: 'c3',
    time: '10:41',
    author: 'Ruth Kavanagh',
    role: 'Head of Finance',
    text: 'Is Teams still safe to use?',
  },
  {
    id: 'c4',
    time: '10:44',
    author: 'Mark Ellery',
    role: 'Operations Manager',
    text: 'Should we shut everything down?',
  },
  {
    id: 'c5',
    time: '10:52',
    author: 'Priya Raman',
    role: 'Finance Assistant',
    text: 'Has anyone contacted IT? I keep getting voicemail.',
  },
];

export const RUN1_MISSING = [
  'No agreed plan for who decides what during an incident.',
  'No second way to communicate when the usual systems are affected.',
  'No pre-agreed contacts — internal, insurer, or specialist support.',
  'No instruction for staff on what to do, or what to leave alone.',
];

/* ── Run 1 recovery checks ────────────────────────────────────────────────── */

export interface RecoveryCheck {
  label: string;
  result: string;
  ok: boolean;
  detail: string;
}

export const RUN1_RECOVERY_CHECKS: RecoveryCheck[] = [
  {
    label: 'Backup found',
    result: 'Yes',
    ok: true,
    detail: 'Copies of most systems exist, taken nightly.',
  },
  {
    label: 'Last successful recovery test',
    result: '14 months ago',
    ok: false,
    detail: 'A backup that has not been restored recently is an assumption, not a capability.',
  },
  {
    label: 'Backup reachable',
    result: 'No',
    ok: false,
    detail: 'The backup system sits inside the same environment the attacker reached.',
  },
  {
    label: 'Clean environment to restore into',
    result: 'None ready',
    ok: false,
    detail: 'Restoring onto affected machines risks putting the problem straight back.',
  },
  {
    label: 'Older applications supported',
    result: 'Partly',
    ok: false,
    detail: 'Two systems need versions and settings nobody has written down.',
  },
  {
    label: 'Documented recovery priorities',
    result: 'None',
    ok: false,
    detail: 'With everything down at once, nobody can agree what comes back first.',
  },
];

export const RUN1_BACKUP_LESSON =
  'Having backup copies is not the same as being able to restore operations quickly and safely. Recovery is something an organisation practises, not something it owns.';

/* ── Run 1 consequences ───────────────────────────────────────────────────── */

export interface ConsequenceEntry {
  when: string;
  headline: string;
  detail: string;
}

export const RUN1_CONSEQUENCES: ConsequenceEntry[] = [
  {
    when: 'Day 1',
    headline: 'Critical operations unavailable.',
    detail: 'Finance, payroll, shared files and the customer system are all down. Staff work on paper.',
  },
  {
    when: 'Day 3',
    headline: 'Customers and service users affected.',
    detail: 'Appointments, queries and supplier payments are delayed. Calls come in faster than they can be answered.',
  },
  {
    when: 'Day 6',
    headline: 'Sensitive information confirmed stolen.',
    detail: 'Finance, HR and customer data left the organisation before anything was encrypted.',
  },
  {
    when: 'Week 2',
    headline: 'Recovery continues.',
    detail: 'Systems come back one at a time. Two older applications take much longer than expected.',
  },
  {
    when: 'Following weeks',
    headline: 'The incident keeps costing.',
    detail:
      'Investigation, customer communication, data-protection obligations, possible regulatory enquiry, contractual questions from clients, legal advice, staff time and lost work all continue well after the systems return.',
  },
];

export const RUN1_CONSEQUENCE_NOTE =
  'What follows an incident depends on the organisation, the information involved and the obligations it is under. Not every incident leads to a penalty — but notification duties, enquiries, contractual questions and cost are all realistic possibilities.';

/* ── Run 1 timeline ───────────────────────────────────────────────────────── */

export interface TimelineEntry {
  time: string;
  label: string;
  tone?: 'bad' | 'good' | 'watch' | 'neutral';
  note?: string;
}

export const RUN1_TIMELINE: TimelineEntry[] = [
  { time: '08:51', label: 'Initial access', tone: 'bad', note: 'Signed in as an employee.' },
  { time: '09:04', label: 'Account exploration', tone: 'bad', note: 'Shared files browsed.' },
  { time: '09:17', label: 'Sensitive files accessed', tone: 'bad', note: 'Finance and customer records.' },
  { time: '09:46', label: 'Data stolen', tone: 'bad', note: '3.8 GB copied out.' },
  { time: '10:31', label: 'Ransomware deployed', tone: 'bad', note: 'Systems become unusable.' },
];

/* ── Run 2: what the organisation changed ─────────────────────────────────── */

export interface ControlBrief {
  id: string;
  name: string;
  icon: IconName;
  /** Plain English — this is the first time some learners will meet the term. */
  plain: string;
  purpose: 'Prevent' | 'Detect' | 'Restrict' | 'Respond' | 'Recover';
}

export const RUN2_CONTROLS: ControlBrief[] = [
  {
    id: 'mfa',
    name: 'Multi-factor authentication',
    icon: 'lock',
    plain: 'Signing in needs a second proof — a code or an approval — as well as the password.',
    purpose: 'Prevent',
  },
  {
    id: 'least-privilege',
    name: 'Least privilege',
    icon: 'key',
    plain: 'Each person can reach only the systems their job actually needs.',
    purpose: 'Restrict',
  },
  {
    id: 'monitoring',
    name: 'Security monitoring',
    icon: 'eye',
    plain: 'Someone is watching for unusual account behaviour and can raise it quickly.',
    purpose: 'Detect',
  },
  {
    id: 'ir-plan',
    name: 'Incident response plan',
    icon: 'sliders',
    plain: 'An agreed, practised set of steps: who decides, who is told, and how.',
    purpose: 'Respond',
  },
  {
    id: 'backups',
    name: 'Tested, separated backups',
    icon: 'archive',
    plain: 'Copies kept out of reach of the live environment, and restored in practice runs.',
    purpose: 'Recover',
  },
];

export const RUN2_PATH: AccessNodeDef[] = [
  {
    id: 'account',
    label: 'Employee account',
    icon: 'employee',
    time: '09:06',
    finding: {
      title: "Joel Whitfield's account — reached",
      lines: [
        'The attacker is signed in as a customer services adviser.',
        'Mailbox and personal work folders are readable.',
        'This is a real compromise. The controls did not stop it.',
      ],
    },
  },
  {
    id: 'shared',
    label: 'Team files',
    icon: 'archive',
    time: '09:11',
    finding: {
      title: 'Customer services team folder — reached',
      lines: [
        'Around 90 working files, all belonging to Joel’s own team.',
        'In the first run the same account could open 1,240 files across the organisation.',
      ],
    },
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: 'database',
    time: '—',
    finding: {
      title: 'Finance — restricted',
      lines: [
        'Joel’s job never involves the finance system, so his account cannot open it.',
        'The attacker tries, and is refused.',
      ],
    },
  },
  {
    id: 'admin',
    label: 'Administrative resources',
    icon: 'network',
    time: '—',
    finding: {
      title: 'Administrative resources — restricted',
      lines: [
        'The settings that control accounts and systems sit behind separate, tightly held access.',
        'Without them the attacker cannot spread quietly across the organisation.',
      ],
    },
  },
  {
    id: 'backup',
    label: 'Backup systems',
    icon: 'server',
    time: '—',
    finding: {
      title: 'Backup systems — restricted',
      lines: [
        'Backups are kept separate from the everyday environment.',
        'Nothing an ordinary staff account can reach is able to change or delete them.',
      ],
      note: 'This is the single control that most changes how the story ends.',
    },
  },
];

export const BLAST_RADIUS_NOTE =
  'Blast radius means how much of the organisation an attacker can reach after one account or device is compromised. Limiting what each account can open does not stop the compromise — it shrinks what the compromise is worth.';

/* ── Run 2 decisions ──────────────────────────────────────────────────────── */

export interface ChoiceDef {
  id: string;
  label: string;
  note?: string;
}

export const DETECTION_ALERT = {
  time: '09:18',
  title: 'Unusual account behaviour detected',
  rows: [
    { label: 'Account', value: 'Joel Whitfield — Customer Services' },
    { label: 'Signal', value: 'Sign-in approved, then behaviour unlike this account', flag: 'unusual' as const },
    { label: 'Activity', value: '90 files opened in four minutes', flag: 'unusual' as const },
    { label: 'Raised by', value: 'Monitoring service — Sam Okafor' },
  ],
  note: 'This is a genuine alert, and it is not certain yet. Some alerts turn out to be someone working unusually.',
};

export const DETECTION_CHOICES: ChoiceDef[] = [
  {
    id: 'disable',
    label: 'Disable the account and escalate',
    note: 'Fastest containment. Interrupts a colleague if the alert turns out to be innocent.',
  },
  {
    id: 'investigate',
    label: 'Investigate before taking action',
    note: 'More certainty before disrupting anyone. Costs time while the attacker is still active.',
  },
  {
    id: 'monitor',
    label: 'Continue monitoring',
    note: 'Least disruption now. The attacker keeps working for as long as you watch.',
  },
];

export const DETECTION_RESULTS: Record<string, { time: string; headline: string; detail: string }> = {
  disable: {
    time: '09:26',
    headline: 'Access cut at 09:26.',
    detail:
      'Joel’s sign-in is disabled and active sessions are ended. He is off his systems for 40 minutes and rightly annoyed — but the attacker loses the account eight minutes after the alert.',
  },
  investigate: {
    time: '09:41',
    headline: 'Confirmed at 09:41, then contained.',
    detail:
      'The team checks the activity against Joel’s normal work and confirms it is not him. The evidence is stronger — and the attacker has had another 23 minutes.',
  },
  monitor: {
    time: '10:16',
    headline: 'Watched until 10:16.',
    detail:
      'The team learns a great deal about what the attacker is doing. They also learn it while the attacker keeps copying files and reaching further.',
  },
};

export interface PriorityActionDef extends ChoiceDef {
  icon: IconName;
}

export const PRIORITY_ACTIONS: PriorityActionDef[] = [
  {
    id: 'isolate',
    label: 'Isolate affected devices',
    icon: 'laptop',
    note: 'Take the affected machines off the network so nothing spreads from them.',
  },
  {
    id: 'backups',
    label: 'Protect backup infrastructure',
    icon: 'archive',
    note: 'Confirm the backups are separated and cannot be reached from the affected environment.',
  },
  {
    id: 'evidence',
    label: 'Preserve evidence',
    icon: 'search',
    note: 'Capture logs and system images before anything is rebuilt or wiped.',
  },
  {
    id: 'staff',
    label: 'Warn staff',
    icon: 'message',
    note: 'Tell everyone what is happening, and what to leave alone.',
  },
  {
    id: 'credentials',
    label: 'Disable compromised credentials',
    icon: 'key',
    note: 'Reset the affected sign-ins and end any sessions still open.',
  },
  {
    id: 'shutdown',
    label: 'Shut down every system',
    icon: 'server',
    note: 'Stops everything, including the parts that are still working — and the evidence.',
  },
];

export const STAFF_CHOICES: ChoiceDef[] = [
  {
    id: 'alt-channel',
    label: 'One clear message on the agreed alternative channel',
    note: 'Everyone gets the same instruction at the same time, on a system that is unaffected.',
  },
  {
    id: 'managers',
    label: 'Ask each manager to brief their own team',
    note: 'Reaches people, but the message changes shape on the way.',
  },
  {
    id: 'wait',
    label: 'Wait until email is back before telling everyone',
    note: 'Keeps things quiet — while people carry on using systems they should not.',
  },
];

export const STAFF_RESULTS: Record<string, string> = {
  'alt-channel':
    'Within twenty minutes every member of staff has the same three instructions: do not switch machines on and off, do not use the shared drive, and report anything unusual to the incident line.',
  managers:
    'Most teams are briefed within the hour. Two receive a slightly different version, and a handful of people keep working on affected files for longer than they should.',
  wait:
    'Staff fill the silence with guesses. Several keep opening shared files, and one team restarts machines that the responders needed left alone.',
};

export const RUN2_STAFF_ACTIONS = [
  'Incident escalation activated — the named incident lead takes the decisions.',
  'Affected devices isolated by the IT team within minutes of the call.',
  'Alternative communication channel opened, agreed in advance for exactly this.',
  'Staff given three clear instructions rather than five different rumours.',
  'Evidence preserved before anything is rebuilt.',
  'Insurer and specialist support contacted from a pre-agreed list.',
];

/* ── Run 2 recovery board ─────────────────────────────────────────────────── */

export interface RecoveryServiceDef {
  id: string;
  label: string;
  icon: IconName;
  /** Why the organisation cares about this one. */
  stake: string;
  /** Services that must be back first. */
  requires: string[];
  /** Shown once the plan is confirmed. */
  requiresPlain?: string;
}

export const RECOVERY_SERVICES: RecoveryServiceDef[] = [
  {
    id: 'identity',
    label: 'Identity & access',
    icon: 'lock',
    stake: 'How staff sign in. Everything else depends on it.',
    requires: [],
    requiresPlain: 'Nothing — but nothing else can safely come back before it.',
  },
  {
    id: 'shared',
    label: 'Shared file storage',
    icon: 'archive',
    stake: 'The working files most teams need to do anything at all.',
    requires: ['identity'],
    requiresPlain: 'Needs identity & access.',
  },
  {
    id: 'customers',
    label: 'Customer services',
    icon: 'users',
    stake: '4,000 service users are already waiting.',
    requires: ['identity', 'shared'],
    requiresPlain: 'Needs identity & access, and the shared files its records sit on.',
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: 'database',
    stake: 'Suppliers are owed money this week.',
    requires: ['identity', 'shared'],
    requiresPlain: 'Needs identity & access, and shared file storage.',
  },
  {
    id: 'payroll',
    label: 'Payroll',
    icon: 'server',
    stake: '320 people are paid on Thursday.',
    requires: ['identity', 'finance'],
    requiresPlain: 'Needs identity & access, and finance data to run against.',
  },
  {
    id: 'email',
    label: 'Email',
    icon: 'email',
    stake: 'Useful — but the incident channel is already covering communication.',
    requires: ['identity'],
    requiresPlain: 'Needs identity & access.',
  },
];

/** The order the organisation's own documented priorities point to. */
export const RECOVERY_IDEAL_ORDER = ['identity', 'shared', 'customers', 'finance', 'payroll', 'email'];

export const RECOVERY_BRIEF =
  'Recovery is not one button. Services depend on each other, and the order they come back in decides who is affected for how long.';

/* ── The recommended response path ────────────────────────────────────────── */

/**
 * The response model this module teaches, independent of anything the learner
 * chose. It sits beside their own run on the final screen rather than replacing
 * it: the experience of a consequence and an explicit statement of the stronger
 * response are two different things, and a learner needs both.
 *
 * Principles, not a procedure. Nothing here is a legal or operational
 * prescription — real incident decisions depend on the organisation.
 */
export interface ResponseStep {
  label: string;
  icon: IconName;
}

export const GOOD_PRACTICE_PATH: ResponseStep[] = [
  { label: 'Detect suspicious behaviour', icon: 'eye' },
  { label: 'Contain compromised access quickly', icon: 'key' },
  { label: 'Isolate affected systems', icon: 'laptop' },
  { label: 'Preserve evidence and protect recovery capability', icon: 'archive' },
  { label: 'Use the agreed incident communication process', icon: 'message' },
  { label: 'Restore services according to tested dependencies', icon: 'network' },
];

export const GOOD_PRACTICE_PATH_NOTE =
  'Incident decisions depend on the circumstances, but these principles generally reduce attacker opportunity and support safer recovery.';

/* ── Closing message ──────────────────────────────────────────────────────── */

export const FINAL_MESSAGE = 'The attack did not need to be completely stopped for the controls to matter.';

export const FINAL_SUPPORT =
  'Each layer created another opportunity to prevent, detect, contain, respond or recover. Together, those opportunities changed the outcome.';
