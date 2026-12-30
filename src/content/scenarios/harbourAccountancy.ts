/**
 * Scenario: Harbour Accountancy Ltd — phishing to client-file access.
 *
 * Fictional teaching content, deliberately free of UI code. To add a scenario,
 * copy this file, change the data and register it in `./index.ts`.
 *
 * The journey below is the whole experience in order: the attack succeeds, its
 * weaknesses are explained, and then five layers are introduced one at a time,
 * each replayed immediately so the learner sees exactly what it changed.
 *
 * Narration is written to be read in a few seconds — one heading and one to
 * three short sentences per step. Every explanation is defensive: the scenario
 * states that a different or more capable attempt exists without ever
 * describing how one would work.
 *
 * Each step also carries its own pacing. The straightforward beats play on
 * their own; the steps where the learner adds a layer, reflects on the breach,
 * or is told the scenario has changed route wait to be acted on. The rule of
 * thumb is that a learner should click because they have something to do, not
 * because the interface needs permission to show the next sentence.
 */

import type { Scenario } from '../../engine/types';
import { harbourKnowledgeCheck } from './harbourAccountancy.check.ts';

/**
 * The narration clips, named exactly as the files sit in
 * `public/assets/Audio/`. Three of the supplied filenames carry typos or an
 * extra space; they are quoted here as-is rather than renamed, so the folder
 * and the scenario can never drift apart.
 *
 * Audio is the stage clock wherever it is set: an automatic stage leaves when
 * the `ended` event fires, and a stage the learner has to act on plays its clip
 * and then stays put. No duration below is ever derived from a file's length.
 */
const AUDIO = {
  introduction: '/assets/Audio/Scenario introduction.mp3',
  origEmail: '/assets/Audio/A convincing email arrives.mp3',
  origClick: '/assets/Audio/Sarah follows the link.mp3',
  origCredentials: '/assets/Audio/Credentials entered.mp3',
  origSignin: '/assets/Audio/Attacker signs in.mp3',
  origFiles: '/assets/Audio/Client files accessed.mp3',
  outcome: '/assets/Audio/Data exposed.mp3',
  weaknesses: '/assets/Audio/Why did this happen.mp3',
  exerciseIntro: '/assets/Audio/exercise explanation.mp3',
  layer1Intro: '/assets/Audio/intro_layer.mp3',
  layer1Result: '/assets/Audio/intro_layer_result.mp3',
  attackerAdapts: '/assets/Audio/attacker_adapts.mp3',
  layer2Intro: '/assets/Audio/second_layer_intro.mp3',
  layer2Result: '/assets/Audio/second_layer_result.mp3',
  /** Supplied as `another_route_transition_mfa.mp3`. */
  anotherRoute: '/assets/Audio/another_route_transition_mfa.mp3',
  layer3Intro: '/assets/Audio/third_layer_intro.mp3',
  layer3Result: '/assets/Audio/third_layer_result.mp3',
  /** Supplied as `defence_indept_transition.mp3`. */
  defenceInDepth: '/assets/Audio/defence_indept_transition.mp3',
  /** Supplied as `hypothetcial _continuation.mp3`, space included. */
  hypothetical: '/assets/Audio/hypothetcial _continuation.mp3',
  layer4Intro: '/assets/Audio/fourth_layer_intro.mp3',
  layer4Result: '/assets/Audio/fourth_layer_result.mp3',
  finalTarget: '/assets/Audio/final_target_transition.mp3',
  layer5Intro: '/assets/Audio/fifth_layer_intro.mp3',
  layer5Result: '/assets/Audio/fifth_layer_results.mp3',
  summary: '/assets/Audio/scenario_summary.mp3',
  quizIntro: '/assets/Audio/quiz_intro.mp3',
} as const;

export const harbourAccountancy: Scenario = {
  id: 'harbour-accountancy',
  organisation: 'Harbour Accountancy Ltd',
  attackName: 'Phishing → account takeover',
  sector: 'Accountancy practice',
  headcount: '24 staff',
  region: 'UK',
  hero: {
    src: './assets/compressed/01-sarah-office-intro.png',
    alt: 'Sarah at her desk in the Harbour Accountancy office, working in Microsoft 365.',
    width: 1448,
    height: 1086,
    eager: true,
  },
  summary: 'Sarah in Accounts receives an email asking her to reset her Microsoft password.',
  intro:
    'Sarah works in Accounts at a small business using Microsoft 365. Her account can access information the organisation needs to protect.',
  introductionPacing: {
    autoplayDuration: 5200,
    narrationAudio: AUDIO.introduction,
    pauseAfterNarration: 900,
  },
  notReachedLabel: 'Not reached',

  // ── The attack path ──────────────────────────────────────────────────────
  nodes: [
    {
      id: 'employee',
      label: 'Sarah',
      subtitle: 'Accounts team',
      description: 'A member of staff doing her normal job.',
      icon: 'employee',
    },
    {
      id: 'email',
      label: 'Email',
      subtitle: 'Her inbox',
      description: 'Where the message arrives.',
      icon: 'email',
    },
    {
      id: 'laptop',
      label: 'Credentials',
      subtitle: 'Her password',
      description: 'The password that unlocks her work account.',
      icon: 'key',
    },
    {
      id: 'm365',
      label: 'Microsoft 365',
      subtitle: 'Email and files',
      description: 'The account that holds the firm\'s working data.',
      icon: 'cloud',
    },
    {
      id: 'client-files',
      label: 'Client Files',
      subtitle: 'Sensitive data',
      description: 'Tax records, payroll and client bank details.',
      icon: 'files',
      isTargetAsset: true,
    },
  ],

  // ── The five layers, in the order the journey introduces them ────────────
  controls: [
    {
      id: 'email-filtering',
      name: 'Improve email filtering',
      shortName: 'Filtering',
      type: 'preventive',
      icon: 'filter',
      functionLabel: 'Technology can prevent',
      functionWord: 'Filter',
      description:
        'Email filtering can identify and block many suspicious messages before employees ever see them.',
      detail:
        'Inbound mail, links and attachments are scanned, and messages that look like phishing are held back rather than delivered.',
      limitation:
        'Filtering removes a large share of suspicious messages, but it cannot identify every malicious message. Something less obvious can still arrive.',
      lesson: 'The suspicious message never reached Sarah.',
    },
    {
      id: 'awareness-training',
      name: 'Security awareness',
      shortName: 'Awareness',
      type: 'human',
      icon: 'training',
      functionLabel: 'People can recognise',
      functionWord: 'Recognise',
      description:
        'Technical controls cannot identify every suspicious request. Training helps people recognise unusual messages and report them.',
      detail:
        'Short, regular training on what an unusual request looks like, plus a no-blame way to report anything that seems wrong.',
      limitation:
        'Training reduces human risk, but it cannot guarantee that every person will recognise every attack. It works alongside the technical layers, not instead of them.',
      lesson: 'Sarah recognised something was wrong.',
    },
    {
      id: 'mfa',
      name: 'Multi-factor authentication',
      shortName: 'MFA',
      type: 'preventive',
      icon: 'key',
      functionLabel: 'Identity controls can protect',
      functionWord: 'Protect',
      description:
        'MFA requires another verification step in addition to the password.',
      detail:
        'Signing in needs something beyond the password — usually a prompt or code on a device the account owner has — so knowing the password is no longer enough on its own.',
      limitation:
        'MFA is strong identity protection, not a universal solution. It does not stop a password being exposed, and it is not the only layer an organisation needs.',
      lesson: 'The password alone was not enough.',
    },
    {
      id: 'login-monitoring',
      name: 'Login monitoring',
      shortName: 'Monitoring',
      type: 'detective',
      icon: 'eye',
      functionLabel: 'Monitoring can detect',
      functionWord: 'Detect',
      description:
        'Prevention does not always work. Monitoring helps an organisation recognise suspicious activity when something gets through.',
      detail:
        'Sign-ins are checked for the unusual — a new country, an unfamiliar device, a journey that is not possible — and anything odd raises an alert for someone to look at.',
      limitation:
        'Monitoring detects activity; it does not necessarily block it. An alert is only worth as much as the response behind it.',
      lesson: 'Suspicious activity generated an alert.',
    },
    {
      id: 'least-privilege',
      name: 'Limit file access',
      shortName: 'Least privilege',
      type: 'limiting',
      icon: 'lock',
      functionLabel: 'Permissions can limit damage',
      functionWord: 'Limit',
      description:
        'People should only have access to the information their role genuinely requires.',
      detail:
        'Known as least privilege. Sensitive client folders are restricted to the people who work on them, so an everyday account simply cannot open them.',
      limitation:
        'Least privilege limits the consequences of a compromise rather than stopping the compromise itself. The account is still compromised and still needs dealing with.',
      lesson: 'Account compromise did not become a full data breach.',
    },
  ],

  // ── Weaknesses, revealed only after the original attack ──────────────────
  // The one-line `explanation` is what the card shows; the three longer fields
  // sit behind the expander so the screen stays light.
  posture: [
    {
      label: 'No MFA',
      explanation: 'The exposed credentials were enough to sign in.',
      status: 'weak',
      improvedByControlId: 'mfa',
      vulnerability:
        'The password becomes a single point of failure. If somebody obtains it, there is no additional verification barrier.',
      consequence:
        'An attacker may be able to access email, files and other services available to that account.',
      mitigation:
        'Multi-factor authentication requires another verification step in addition to the password.',
    },
    {
      label: 'Broad file access',
      explanation: 'Sarah\'s account could reach more information than her role required.',
      status: 'weak',
      improvedByControlId: 'least-privilege',
      vulnerability:
        'Every account can open far more than its role needs, so the damage from any one account being misused is much larger than it has to be.',
      consequence:
        'If that account is compromised, the attacker may be able to access a much wider range of sensitive information.',
      mitigation:
        'Least privilege: give each role access only to what it genuinely needs, and review it periodically.',
    },
    {
      label: 'No unusual-login monitoring',
      explanation: 'The unexpected account access did not immediately generate an alert.',
      status: 'weak',
      improvedByControlId: 'login-monitoring',
      vulnerability:
        'Nothing is watching how accounts are being used, so unusual activity looks exactly like normal activity.',
      consequence:
        'An attacker may remain in the account longer, giving them more time to explore systems or access information.',
      mitigation:
        'Login monitoring can flag unusual sign-ins or behaviour so somebody has an opportunity to investigate and respond.',
    },
    {
      label: 'Basic email filtering',
      explanation: 'The suspicious email reached Sarah\'s inbox.',
      status: 'partial',
      improvedByControlId: 'email-filtering',
      vulnerability:
        'Suspicious messages arrive looking like ordinary work email, which leaves the decision to whoever happens to be busiest.',
      consequence:
        'Employees may be exposed to convincing phishing messages designed to obtain credentials or trigger unsafe actions.',
      mitigation:
        'Improved email filtering can identify and block many suspicious messages before they reach the user.',
    },
  ],

  // ── The journey ──────────────────────────────────────────────────────────
  journey: [
    // ── Scene 1: the original attack, with nothing in place ───────────────
    // One learner action starts this; the five events then play themselves out.
    {
      id: 'orig-email',
      kind: 'attack',
      phase: 'attack',
      // Longer than a text-only beat: there is a whole inbox to take in.
      pacing: {
        autoplayDuration: 4200,
        narrationAudio: AUDIO.origEmail,
      },
      media: {
        src: './assets/compressed/02-phishing-email.png',
        alt: 'Sarah\'s inbox. The top message, "Action required: Reset your Microsoft account password", is flagged as coming from an external sender and asks her to reset her password within 24 hours.',
        layout: 'side',
        tone: 'bad',
        noteTitle: 'What matters here',
        note: 'The message is designed to look like an ordinary work request.',
        width: 1448,
        height: 1086,
      },
      time: '09:14',
      targetNodeId: 'email',
      eventLabel: 'Original phishing attempt',
      heading: 'A convincing email arrives',
      narrative:
        'Sarah receives what looks like a routine password-reset email. It appears familiar and urgent.',
      successNodeState: 'compromised',
      successStateLabel: 'Delivered',
      interactions: [],
    },
    {
      id: 'orig-click',
      kind: 'attack',
      phase: 'attack',
      // Long enough for the picture to be looked at, as the other illustrated
      // stages are. The narration is still what actually moves this on.
      pacing: {
        autoplayDuration: 4200,
        narrationAudio: AUDIO.origClick,
      },
      media: {
        src: './assets/compressed/08-sarah-follows-link.png',
        alt: 'Sarah at her desk, selecting the "Verify your account" link in the message. A browser tab opens a sign-in page that copies the Microsoft 365 one, with the address login-microsoftsecure.com flagged as a suspicious URL.',
        layout: 'side',
        tone: 'bad',
        width: 1448,
        height: 1086,
      },
      time: '09:16',
      targetNodeId: 'employee',
      eventLabel: 'Fake sign-in page',
      heading: 'Sarah follows the link',
      narrative:
        'The link opens a page designed to look like the normal sign-in service Sarah uses for work.',
      teachingPoint: {
        title: 'What matters here',
        text: 'The attacker is relying on the fake page looking familiar.',
      },
      successNodeState: 'compromised',
      successStateLabel: 'Link followed',
      interactions: [],
    },
    {
      id: 'orig-credentials',
      kind: 'attack',
      phase: 'attack',
      pacing: {
        autoplayDuration: 4200,
        narrationAudio: AUDIO.origCredentials,
      },
      media: {
        src: './assets/compressed/03-fake-sign-in-page.png',
        alt: 'A browser showing a sign-in page that copies the Microsoft 365 one. The address bar reads login-microsoftsecure.com and is flagged as a suspicious URL.',
        layout: 'side',
        tone: 'bad',
        noteTitle: 'What changed',
        note: 'The attacker now has Sarah\'s sign-in credentials.',
        // The illustration carries its own "educational mockup" explanation, so
        // this is only the label — repeating the sentence would say it twice.
        badge: 'Educational mock-up',
        width: 1448,
        height: 1086,
      },
      time: '09:18',
      targetNodeId: 'laptop',
      eventLabel: 'Credentials exposed',
      heading: 'Credentials entered on a fake sign-in page',
      narrative:
        'Sarah enters her email address and password. Because the page is fake, those credentials are now exposed to the attacker.',
      successNodeState: 'compromised',
      successStateLabel: 'Credentials exposed',
      interactions: [],
    },
    {
      id: 'orig-signin',
      kind: 'attack',
      phase: 'attack',
      pacing: {
        autoplayDuration: 4200,
        narrationAudio: AUDIO.origSignin,
      },
      // Account access, not detection: nothing is watching yet, and login
      // monitoring is four layers away. The artwork has to show the sign-in
      // succeeding rather than an alert being raised.
      media: {
        src: './assets/compressed/09-attacker-account-access.png',
        alt: 'Two panels. On the left, the attacker signs in to Microsoft 365 with Sarah\'s email address and her exposed password. On the right, her account is open: mail, files and shared documents are all available.',
        layout: 'side',
        tone: 'bad',
        width: 1448,
        height: 1086,
      },
      time: '09:20',
      targetNodeId: 'm365',
      eventLabel: 'Account sign-in',
      heading: 'The attacker signs in',
      narrative:
        'The attacker uses Sarah\'s exposed credentials. No additional verification is required, so the Microsoft 365 account is accessed.',
      teachingPoint: {
        title: 'What changed',
        text: 'Knowing the password was enough to access the account.',
      },
      successNodeState: 'compromised',
      successStateLabel: 'Account accessed',
      interactions: [],
    },
    {
      id: 'orig-files',
      kind: 'attack',
      phase: 'attack',
      pacing: {
        autoplayDuration: 4200,
        narrationAudio: AUDIO.origFiles,
      },
      media: {
        src: './assets/compressed/10-client-files-exposed.png',
        alt: 'The client files area of the firm\'s cloud storage, open to the attacker: client contracts, financial statements, tax returns and personal data, each marked highly sensitive.',
        layout: 'side',
        tone: 'bad',
        width: 1448,
        height: 1086,
      },
      time: '09:22',
      targetNodeId: 'client-files',
      eventLabel: 'Client files',
      heading: 'Client files accessed',
      narrative:
        'Sarah\'s account can reach more information than her role needs, allowing the attacker to access sensitive client files.',
      teachingPoint: {
        title: 'Why this matters',
        text: 'The permissions on one account determine how much damage an attacker can do after gaining access.',
      },
      successNodeState: 'compromised',
      successStateLabel: 'Data exposed',
      interactions: [],
    },
    {
      id: 'baseline-outcome',
      kind: 'outcome',
      phase: 'attack',
      pacing: {
        progression: 'manual',
        requiresInteraction: true,
        narrationAudio: AUDIO.outcome,
      },
      snapshotAs: 'baseline',
      heading: 'Sensitive data exposed',
      narrative:
        'One convincing email has become a data breach — but the email alone did not cause the full outcome.',
      supportingText:
        'Several weaknesses had to line up for the attacker to reach sensitive information.',
      actionLabel: 'Why did this happen?',
    },
    {
      id: 'weaknesses',
      kind: 'weaknesses',
      phase: 'attack',
      pacing: {
        progression: 'manual',
        requiresInteraction: true,
        narrationAudio: AUDIO.weaknesses,
      },
      heading: 'Why did the attack succeed?',
      lead:
        'The attacker relied on several weaknesses. Each one gives the organisation an opportunity to break or weaken the attack path.',
      actionLabel: 'Start adding layers',
    },

    // ── How the second half of the exercise works ─────────────────────────
    // Read, then acted on. The narration explains the loop the learner is
    // about to repeat five times; the screen states it in three words a piece.
    {
      id: 'exercise-intro',
      kind: 'exercise',
      phase: 'layers',
      pacing: {
        progression: 'manual',
        requiresInteraction: true,
        narrationAudio: AUDIO.exerciseIntro,
      },
      heading: 'Build the defence layers',
      lead:
        'We’ll add one security control at a time and replay the attack to see what changes.',
      flow: [
        { icon: 'shield', label: 'Add a control' },
        { icon: 'restart', label: 'Replay the attack' },
        { icon: 'eye', label: 'See what changes' },
      ],
      actionLabel: 'Start building the defences',
      media: {
        src: './assets/compressed/11_defence_layers.png',
        alt: 'The loop this part of the exercise follows: the attack as it stands today, a security control added to it, and the result that follows — with a replay arrow leading back to the start.',
        layout: 'side',
        // An instructional diagram rather than an incident: no state colour.
        tone: 'neutral',
        width: 1448,
        height: 1086,
      },
    },

    // ── Layer 1: email filtering ──────────────────────────────────────────
    {
      id: 'add-filtering',
      kind: 'defence',
      phase: 'layers',
      controlId: 'email-filtering',
      pacing: { narrationAudio: AUDIO.layer1Intro },
      title: 'First layer: Improve email filtering',
      actionLabel: 'Add Email Filtering',
      tag: 'New layer',
    },
    {
      id: 'replay-filtering',
      kind: 'attack',
      phase: 'layers',
      // The layer has just been added: show the result, then move on unasked.
      // Narration is the clock; the duration is what a silent run gets.
      pacing: { autoplayDuration: 3800, narrationAudio: AUDIO.layer1Result },
      resetsPath: true,
      tag: 'Replay — the same attack',
      time: '09:14',
      targetNodeId: 'email',
      eventLabel: 'Original phishing attempt',
      heading: 'The message arrives anyway',
      narrative: 'Nothing catches the message, and it reaches Sarah\'s inbox.',
      successNodeState: 'compromised',
      successStateLabel: 'Delivered',
      successNote: 'The first attack no longer works.',
      interactions: [
        {
          controlId: 'email-filtering',
          outcome: 'blocks',
          heading: 'The message never arrives',
          stateLabel: 'Blocked',
          explanation:
            'The original phishing message is detected before reaching Sarah\'s inbox. She never sees it and never has to make a decision about it.',
        },
      ],
    },

    // ── Layer 2: security awareness ───────────────────────────────────────
    {
      id: 'adapt-to-awareness',
      kind: 'note',
      phase: 'layers',
      pacing: { autoplayDuration: 3800, narrationAudio: AUDIO.attackerAdapts },
      resetsPath: true,
      tag: 'The attacker adapts',
      heading: 'A less obvious message arrives',
      narrative:
        'That attempt failed. Attackers do not always repeat exactly the same approach, and this message looks less obviously suspicious — so it reaches Sarah\'s inbox. Without training, she would be at risk of acting on it.',
      nodeEffect: { nodeId: 'email', state: 'compromised', label: 'Delivered' },
    },
    {
      id: 'add-awareness',
      kind: 'defence',
      phase: 'layers',
      controlId: 'awareness-training',
      pacing: { narrationAudio: AUDIO.layer2Intro },
      title: 'Second layer: Security awareness',
      actionLabel: 'Add Security Awareness',
      tag: 'New layer',
    },
    {
      id: 'replay-awareness',
      kind: 'attack',
      phase: 'layers',
      // Carries the honest caveat about training — long enough to read it.
      pacing: { autoplayDuration: 4800, narrationAudio: AUDIO.layer2Result },
      tag: 'Replay — the new message',
      time: '10:02',
      targetNodeId: 'employee',
      eventLabel: 'Suspicious request',
      heading: 'Sarah acts on it',
      narrative:
        'With nothing to go on, Sarah treats the request as routine and enters her password.',
      successNodeState: 'compromised',
      successStateLabel: 'Link followed',
      interactions: [
        {
          controlId: 'awareness-training',
          outcome: 'blocks',
          heading: 'Sarah reports it',
          stateLabel: 'Reported',
          explanation:
            'Sarah recognises that the request is unusual and reports it instead of entering her password.',
          caveat:
            'Training reduces human risk, but it cannot guarantee that every person will recognise every attack. This outcome is an educational example, not a claim of perfect protection.',
        },
      ],
    },

    // ── Layer 3: MFA ──────────────────────────────────────────────────────
    {
      id: 'branch-to-mfa',
      kind: 'note',
      phase: 'layers',
      // The narration is what makes sure this route change registers, so the
      // stage is held for as long as the clip runs rather than for a press.
      // The duration is the silent-run floor, and it is the longest the
      // journey uses: without narration this caveat still has to be read.
      pacing: { autoplayDuration: 6000, narrationAudio: AUDIO.anotherRoute },
      resetsPath: true,
      tag: 'Another route',
      heading: 'The password becomes exposed elsewhere',
      narrative:
        'The phishing attempt failed. To demonstrate another security layer, the scenario now assumes Sarah\'s password becomes exposed through a different route, and the attacker tries to use it.',
      caveat:
        'The route is deliberately left abstract. The learning objective here is defensive: what protects an account once a password is no longer secret.',
      nodeEffect: { nodeId: 'laptop', state: 'compromised', label: 'Credentials exposed' },
    },
    {
      id: 'add-mfa',
      kind: 'defence',
      phase: 'layers',
      controlId: 'mfa',
      pacing: { narrationAudio: AUDIO.layer3Intro },
      title: 'Third layer: Multi-factor authentication',
      actionLabel: 'Enable MFA',
      tag: 'New layer',
    },
    {
      id: 'replay-mfa',
      kind: 'attack',
      phase: 'layers',
      // Holds on the exposure-versus-sufficiency distinction, which is the
      // whole point of the layer.
      pacing: { autoplayDuration: 4800, narrationAudio: AUDIO.layer3Result },
      tag: 'Replay — the sign-in attempt',
      time: '11:52',
      targetNodeId: 'm365',
      eventLabel: 'Credentials exposed',
      heading: 'The sign-in succeeds',
      narrative: 'The password is all that stands in the way, so the sign-in goes through.',
      successNodeState: 'compromised',
      successStateLabel: 'Account compromised',
      interactions: [
        {
          controlId: 'mfa',
          outcome: 'blocks',
          heading: 'The sign-in is refused',
          stateLabel: 'Blocked',
          explanation:
            'The attacker knows Sarah\'s password, but the password alone is no longer enough to sign in.',
          caveat:
            'MFA did not stop the password being exposed. It stopped the exposed password being enough.',
        },
      ],
    },

    // ── Layer 4: login monitoring ─────────────────────────────────────────
    {
      id: 'branch-to-monitoring',
      kind: 'note',
      phase: 'layers',
      // The scenario changes shape here, and it must not flash past: the
      // narration carries it, and the duration is the silent-run floor.
      pacing: { autoplayDuration: 6000, narrationAudio: AUDIO.defenceInDepth },
      resetsPath: true,
      tag: 'Defence in depth',
      heading: 'What if access still occurs?',
      narrative:
        'The password-based attempt was stopped. But organisations cannot assume every preventive control will always work. To see why the remaining layers matter, the scenario now explores what happens if an account is accessed through another incident.',
      caveat:
        'This is a hypothetical continuation designed to demonstrate defence in depth. It is not a claim that this attacker could get past an identity control.',
      nodeEffect: { nodeId: 'laptop', state: 'compromised', label: 'Credentials exposed' },
    },
    {
      id: 'access-occurs',
      kind: 'attack',
      phase: 'layers',
      pacing: { autoplayDuration: 3200, narrationAudio: AUDIO.hypothetical },
      tag: 'Hypothetical continuation',
      time: '12:40',
      targetNodeId: 'm365',
      eventLabel: 'Unexpected account access',
      heading: 'Account accessed',
      narrative:
        'In this hypothetical continuation, the attacker reaches Sarah\'s Microsoft 365 account. Nothing immediately alerts the organisation: the account simply looks like it is in use.',
      successNodeState: 'compromised',
      successStateLabel: 'Account accessed',
      // No layer can act here — monitoring has not been introduced yet. That is
      // the point of this beat: nothing notices.
      interactions: [],
    },
    {
      id: 'add-monitoring',
      kind: 'defence',
      phase: 'layers',
      controlId: 'login-monitoring',
      pacing: { narrationAudio: AUDIO.layer4Intro },
      title: 'Fourth layer: Login monitoring',
      actionLabel: 'Enable Login Monitoring',
      tag: 'New layer',
      media: {
        src: './assets/compressed/04-login-monitoring-alert.png',
        alt: 'A security alert: "Unusual sign-in detected", marked ACCESSED — DETECTED. It lists the account, an unrecognised Windows device, a new location and the time, with options to view details or investigate.',
        layout: 'side',
        tone: 'watch',
        noteTitle: 'The sign-in succeeded',
        note: 'What monitoring adds is that somebody now knows about it.',
        width: 1448,
        height: 1086,
      },
    },
    {
      id: 'replay-monitoring',
      kind: 'attack',
      phase: 'layers',
      // "Detection is not prevention" is the key point of this layer.
      pacing: { autoplayDuration: 4400, narrationAudio: AUDIO.layer4Result },
      tag: 'Replay — the same access',
      time: '12:40',
      targetNodeId: 'm365',
      eventLabel: 'Unexpected account access',
      heading: 'Account accessed',
      narrative: 'The access happens, and nothing raises an alert.',
      successNodeState: 'compromised',
      successStateLabel: 'Account accessed',
      interactions: [
        {
          controlId: 'login-monitoring',
          outcome: 'detects',
          heading: 'Access occurs — and is detected',
          stateLabel: 'Accessed — detected',
          explanation:
            'The sign-in succeeds, but the unusual activity triggers an alert. The organisation now has an opportunity to investigate and respond.',
          caveat:
            'Detection is not the same as prevention. The account has still been accessed; monitoring buys the chance to respond, and somebody has to take it.',
        },
      ],
    },

    // ── Layer 5: least privilege ──────────────────────────────────────────
    {
      id: 'note-files',
      kind: 'note',
      phase: 'layers',
      pacing: { autoplayDuration: 3400, narrationAudio: AUDIO.finalTarget },
      tag: 'The final target',
      heading: 'The attacker goes looking for client files',
      narrative:
        'An account may be compromised without every business system needing to be exposed. What happens next depends entirely on what that one account was allowed to reach.',
    },
    {
      id: 'add-least-privilege',
      kind: 'defence',
      phase: 'layers',
      controlId: 'least-privilege',
      pacing: { narrationAudio: AUDIO.layer5Intro },
      title: 'Fifth layer: Limit file access',
      actionLabel: 'Limit Sarah\'s File Access',
      tag: 'New layer',
      media: {
        src: './assets/compressed/05-least-privilege-access.png',
        alt: 'A file list for Sarah\'s account: everyday project files, templates and a budget are marked "Can view", while Finance, Client Archive, Payroll, HR and Board folders are marked "Access limited".',
        layout: 'side',
        tone: 'good',
        noteTitle: 'What Sarah still needs',
        note: 'Everyday work files stay open to her; finance, payroll and client archives do not.',
        width: 1448,
        height: 1086,
      },
    },
    {
      id: 'replay-least-privilege',
      kind: 'attack',
      phase: 'layers',
      // The closing lesson, and the last thing before the summary.
      pacing: { autoplayDuration: 4800, narrationAudio: AUDIO.layer5Result },
      tag: 'Replay — the final stage',
      time: '12:48',
      targetNodeId: 'client-files',
      eventLabel: 'Sensitive files',
      heading: 'The client files are opened',
      narrative:
        'The account can reach far more than Sarah\'s role needs, and the sensitive client information is exposed.',
      successNodeState: 'compromised',
      successStateLabel: 'Data exposed',
      interactions: [
        {
          controlId: 'least-privilege',
          outcome: 'limits',
          heading: 'The files stay out of reach',
          stateLabel: 'Access limited',
          explanation:
            'Sarah\'s account has been compromised, but it does not have permission to reach the most sensitive client information.',
          caveat:
            'The account was compromised, but the incident did not become a major data breach. Least privilege limits the consequences rather than preventing the compromise.',
        },
      ],
    },

    // ── The ending ────────────────────────────────────────────────────────
    // A short before-and-after, then the learner is asked to retrieve what
    // each layer did. The summary deliberately does not list the five layers
    // and their outcomes: that is what the knowledge check is about to ask.
    {
      id: 'summary',
      kind: 'summary',
      phase: 'summary',
      // Narrated, but never narrated onwards: the learner leaves this screen.
      pacing: { narrationAudio: AUDIO.summary },
      heading: 'Layers changed the outcome',
      lead: 'The same threats, met by an organisation that now has five different kinds of protection.',
      beforeLabel: 'Original incident',
      beforeCaption: 'Sensitive data exposed.',
      afterLabel: 'After adding security layers',
      afterCaption:
        'Some attempts were prevented, suspicious access could be detected, and sensitive-data access was limited.',
      actionLabel: 'Check what you learned',
    },
    {
      id: 'knowledge-check',
      kind: 'quiz',
      phase: 'check',
      /*
       * The whole check is one journey step, so this introduction plays once,
       * when the learner first arrives, and not again between challenges. The
       * questions themselves are deliberately silent.
       */
      pacing: { narrationAudio: AUDIO.quizIntro },
      heading: 'Check what you learned',
      lead: 'Five short challenges: which security control acts here, and how does it help?',
    },
    {
      id: 'completion',
      kind: 'completion',
      phase: 'check',
      heading: 'You rebuilt the defence layers',
      lead: 'Great work! You’ve identified how each layer helps.',
    },
  ],

  knowledgeCheck: harbourKnowledgeCheck,

  finalMessage:
    'No single security control can stop every cyber attack. Strong security uses layers. One control may prevent an attack, another may detect it, and another may limit the damage if something still gets through.',
  finalSupport:
    'The goal is not to assume every attack can be prevented. It is to reduce the chance of success, increase the effort required, detect suspicious activity earlier and prevent one failure becoming a major incident.',
  modelShown: ['Prevent', 'Detect', 'Limit'],
  modelNotShown: ['Respond', 'Recover'],
  modelNote:
    'Respond and Recover are the rest of the picture — planning who acts on an alert, and how the business gets back to normal. This introductory scenario does not simulate them.',
};
