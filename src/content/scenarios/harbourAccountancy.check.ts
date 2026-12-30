/**
 * Harbour Accountancy — the closing knowledge check.
 *
 * Five challenges in the order the learner met the controls. Each one puts a
 * situation back on the attack path and asks which control acts there, then how
 * it actually helps.
 *
 * Two rules run through the wrong answers. Every one of them is a control the
 * learner has genuinely met, placed at a point where it does not apply, and
 * every one explains where it *does* belong — a learner who picks it should
 * come away knowing more, not just told they were wrong. And the tempting
 * overstatements are deliberately on the list ("guarantees employees will never
 * fall for phishing", "prevents every unusual sign-in"), because the difference
 * between preventing, detecting and limiting is the whole point of the scenario.
 *
 * Kept in its own file so the questions can be rewritten, or narrated, without
 * touching the story data next to it.
 */

import type { QuizChallenge } from '../../engine/types';

export const harbourKnowledgeCheck: QuizChallenge[] = [
  // ── 1. Email filtering ────────────────────────────────────────────────────
  {
    id: 'check-filtering',
    controlId: 'email-filtering',
    focusNodeId: 'email',
    situation: 'A suspicious email is on its way to Sarah\'s inbox.',
    identify: {
      prompt: 'Which security control can help at this point?',
      correctId: 'email-filtering',
      correctFeedback: 'Email filtering acts first — before the message reaches the inbox.',
      options: [
        { id: 'mfa', label: 'Multi-factor authentication', feedback: 'MFA helps when someone attempts to sign in to an account. At this stage the suspicious message has not reached the sign-in process yet.' },
        { id: 'email-filtering', label: 'Email filtering' },
        { id: 'login-monitoring', label: 'Login monitoring', feedback: 'Monitoring watches how accounts are being used. Nothing has been signed into yet — the message is still on its way to the inbox.' },
        { id: 'least-privilege', label: 'Limit file access', feedback: 'Limiting file access changes what an account can open once somebody is inside. The message has not reached anyone yet.' },
      ],
    },
    explain: {
      prompt: 'How does email filtering help?',
      correctId: 'blocks-some',
      correctFeedback: 'Yes — it acts on the message, before anyone has to judge it.',
      options: [
        { id: 'stops-all-mail', label: 'It prevents anyone from sending email to the organisation.', feedback: 'Filtering does not stop mail being sent. It checks what arrives and holds back what looks malicious.' },
        { id: 'blocks-some', label: 'It can identify and block some suspicious messages before they reach the user.' },
        { id: 'stops-passwords', label: 'It stops stolen passwords being used.', feedback: 'That is multi-factor authentication. Filtering works on messages, not on sign-ins.' },
        { id: 'restricts-files', label: 'It restricts which files Sarah can access.', feedback: 'That is limiting file access. Filtering acts on email, well before anyone reaches a file.' },
      ],
    },
    completion:
      'Email filtering acts before the user sees many suspicious messages, although it cannot identify every attack.',
  },

  // ── 2. Security awareness ─────────────────────────────────────────────────
  {
    id: 'check-awareness',
    controlId: 'awareness-training',
    focusNodeId: 'employee',
    path: [{ nodeId: 'email', state: 'compromised', label: 'Delivered' }],
    situation: 'A suspicious request has reached Sarah despite technical filtering.',
    identify: {
      prompt: 'Which security control can help now?',
      correctId: 'awareness-training',
      correctFeedback: 'Right — this one depends on the person, not the technology.',
      options: [
        { id: 'login-monitoring', label: 'Login monitoring', feedback: 'Monitoring notices unusual account activity. Nothing has been signed into — what is in front of Sarah is a decision about a message.' },
        { id: 'mfa', label: 'Multi-factor authentication', feedback: 'MFA protects the sign-in step. The question here is whether the request is recognised as suspicious in the first place.' },
        { id: 'awareness-training', label: 'Security awareness' },
        { id: 'least-privilege', label: 'Limit file access', feedback: 'Limiting file access reduces what a compromised account can reach. It does nothing about a request landing in somebody\'s inbox.' },
      ],
    },
    explain: {
      prompt: 'How does security awareness help?',
      correctId: 'recognise-report',
      correctFeedback: 'Yes — recognised, and reported safely.',
      options: [
        { id: 'guarantees', label: 'It guarantees employees will never fall for phishing.', feedback: 'No control guarantees that. Training reduces human risk; it cannot make every person recognise every attack.' },
        { id: 'recognise-report', label: 'It improves the chance that staff recognise unusual requests and report them safely.' },
        { id: 'removes-messages', label: 'It removes suspicious messages before they are delivered.', feedback: 'That is email filtering. Awareness helps with what filtering did not catch.' },
        { id: 'blocks-devices', label: 'It blocks sign-ins from unfamiliar devices.', feedback: 'That is closer to MFA and monitoring. Awareness works on a person\'s judgement, not on the sign-in.' },
      ],
    },
    completion:
      'Training reduces human risk but does not provide perfect protection. It works alongside technical controls, not instead of them.',
  },

  // ── 3. Multi-factor authentication ────────────────────────────────────────
  {
    id: 'check-mfa',
    controlId: 'mfa',
    focusNodeId: 'm365',
    path: [{ nodeId: 'laptop', state: 'compromised', label: 'Credentials exposed' }],
    situation: 'The attacker already knows Sarah\'s password and tries to sign in.',
    identify: {
      prompt: 'Which control provides another barrier?',
      correctId: 'mfa',
      correctFeedback: 'Correct — the barrier sits at the sign-in itself.',
      options: [
        { id: 'email-filtering', label: 'Email filtering', feedback: 'The message stage has passed: the attacker already has the password and is at the sign-in.' },
        { id: 'login-monitoring', label: 'Login monitoring', feedback: 'Monitoring can notice a suspicious sign-in after it happens. The question here is what stands in the attacker\'s way.' },
        { id: 'mfa', label: 'Multi-factor authentication' },
        { id: 'least-privilege', label: 'Limit file access', feedback: 'Limiting file access matters once somebody is inside the account, not at the sign-in itself.' },
      ],
    },
    explain: {
      prompt: 'How does MFA help here?',
      correctId: 'another-step',
      correctFeedback: 'Yes — the password alone stops being enough.',
      options: [
        { id: 'never-stolen', label: 'It prevents the password from ever being stolen.', feedback: 'MFA does not stop a password being exposed. It stops the exposed password being enough on its own.' },
        { id: 'detects-phishing', label: 'It automatically detects all phishing emails.', feedback: 'That is email filtering — and no control detects all of them.' },
        { id: 'another-step', label: 'It requires another verification step, so the password alone may not be enough.' },
        { id: 'limits-files', label: 'It limits which client files Sarah can access.', feedback: 'That is limiting file access. MFA acts at the sign-in.' },
      ],
    },
    completion:
      'MFA protects the sign-in stage. It does not prevent every way a password might become exposed.',
  },

  // ── 4. Login monitoring ───────────────────────────────────────────────────
  {
    id: 'check-monitoring',
    controlId: 'login-monitoring',
    focusNodeId: 'm365',
    path: [
      { nodeId: 'laptop', state: 'compromised', label: 'Credentials exposed' },
      { nodeId: 'm365', state: 'compromised', label: 'Signed in' },
    ],
    situation: 'An unexpected sign-in has succeeded. Nothing has stopped it.',
    identify: {
      prompt: 'Which control helps the organisation notice this?',
      correctId: 'login-monitoring',
      correctFeedback: 'Correct — this is the control that makes it visible.',
      options: [
        { id: 'mfa', label: 'Multi-factor authentication', feedback: 'MFA can stop a sign-in, but this one has already succeeded. The question is how anybody finds out.' },
        { id: 'email-filtering', label: 'Email filtering', feedback: 'Filtering acts on email. Nobody is being emailed at this stage.' },
        { id: 'login-monitoring', label: 'Login monitoring' },
        { id: 'least-privilege', label: 'Limit file access', feedback: 'Limiting file access changes what the account can reach — not whether anybody notices the sign-in.' },
      ],
    },
    explain: {
      prompt: 'What does monitoring do in this situation?',
      correctId: 'raises-alert',
      correctFeedback: 'Yes — an opportunity to investigate and respond.',
      options: [
        { id: 'prevents-all', label: 'It automatically prevents every unusual sign-in.', feedback: 'Monitoring is primarily a detective control. It identifies suspicious activity; it does not necessarily stop the access itself.' },
        { id: 'raises-alert', label: 'It raises an alert so the organisation has an opportunity to investigate and respond.' },
        { id: 'replaces-mfa', label: 'It replaces the need for multi-factor authentication.', feedback: 'No. Detecting and preventing are different jobs — monitoring works alongside MFA, not instead of it.' },
        { id: 'removes-access', label: 'It removes the attacker\'s access automatically.', feedback: 'An alert creates the chance to respond, and somebody still has to act on it.' },
      ],
    },
    completion:
      'Detection is not prevention. Monitoring buys the organisation the chance to respond, and somebody has to take it.',
  },

  // ── 5. Least privilege ────────────────────────────────────────────────────
  {
    id: 'check-least-privilege',
    controlId: 'least-privilege',
    focusNodeId: 'client-files',
    path: [
      { nodeId: 'laptop', state: 'compromised', label: 'Credentials exposed' },
      { nodeId: 'm365', state: 'detected', label: 'Accessed — detected' },
    ],
    situation:
      'An attacker has reached Sarah\'s account and goes looking for sensitive client files.',
    identify: {
      prompt: 'Which control can limit the damage?',
      correctId: 'least-privilege',
      correctFeedback: 'Correct — it cannot undo the compromise, but it can contain it.',
      options: [
        { id: 'login-monitoring', label: 'Login monitoring', feedback: 'Monitoring can raise the alert, but it does not change what the account is able to open.' },
        { id: 'least-privilege', label: 'Limit file access', note: 'Least privilege' },
        { id: 'mfa', label: 'Multi-factor authentication', feedback: 'MFA acts at the sign-in. In this situation the account has already been reached.' },
        { id: 'awareness-training', label: 'Security awareness', feedback: 'Awareness helps somebody spot a suspicious request. Nobody is being asked anything here.' },
      ],
    },
    explain: {
      prompt: 'How does this help?',
      correctId: 'role-needs',
      correctFeedback: 'Yes — the account simply cannot open what it does not need.',
      options: [
        { id: 'prevents-compromise', label: 'It prevents every account from being compromised.', feedback: 'It does not prevent the compromise — it limits what the compromise can reach.' },
        { id: 'scans-email', label: 'It scans incoming email for suspicious links.', feedback: 'That is email filtering, back at the start of the path.' },
        { id: 'role-needs', label: 'It gives people access only to the information their role actually requires.' },
        { id: 'another-signin', label: 'It requires another sign-in verification.', feedback: 'That is MFA. This control is about permissions, not identity.' },
      ],
    },
    completion:
      'Even if an account is compromised, restricted permissions can prevent that incident becoming a much larger data breach.',
  },
];
