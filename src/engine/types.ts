/**
 * Attack Path Explorer — core domain types.
 *
 * The scenario is a single continuous *journey*: the attack plays out, its
 * weaknesses are explained, and then each security layer is introduced at the
 * moment its purpose becomes obvious. There is no budget and no shop — the
 * learner is not buying products, they are watching an organisation become
 * gradually more resilient.
 *
 * Everything the engine needs is plain data, so a new scenario can define a
 * completely different progressive journey without touching a component.
 */

/** Names of the built-in icon set (see `src/components/icons/Icon.tsx`). */
export type IconName =
  | 'employee'
  | 'email'
  | 'laptop'
  | 'cloud'
  | 'files'
  | 'shield'
  | 'shield-check'
  | 'eye'
  | 'filter'
  | 'training'
  | 'key'
  | 'lock'
  | 'location'
  | 'check'
  | 'cross'
  | 'alert'
  | 'info'
  | 'image'
  | 'play'
  | 'pause'
  | 'volume'
  | 'volume-off'
  | 'step-back'
  | 'step-forward'
  | 'restart'
  | 'arrow-right'
  | 'trophy'
  | 'clock'
  | 'sliders'
  | 'server'
  | 'database'
  | 'users'
  | 'message'
  | 'search'
  | 'upload'
  | 'archive'
  | 'network';

/**
 * What kind of security function a control performs. This distinction is the
 * heart of the lesson: not every control stops an attack — some only reveal it,
 * and some only contain it.
 */
export type ControlType = 'preventive' | 'detective' | 'limiting' | 'human';

/** Visual + textual state of a node on the attack path. */
export type NodeState =
  | 'neutral' // not yet involved
  | 'active' // the attacker is here right now
  | 'compromised' // the attacker succeeded here
  | 'blocked' // a control stopped the attacker here
  | 'detected' // it happened, and it raised an alert
  | 'protected' // reached, but the asset stayed out of reach
  | 'not-reached'; // this was never touched

/** A stage on the attack path (Sarah → Email → Laptop → M365 → Client Files). */
export interface ScenarioNode {
  id: string;
  label: string;
  subtitle: string;
  description: string;
  /** Icon-based placeholder, used whenever `image` is not set. */
  icon: IconName;
  /**
   * Optional illustration — a path under `/assets`, e.g. `./assets/sarah.svg`.
   * Drop a file in `public/assets`, point at it here, and the path diagram
   * renders it in place of the icon. Nothing else changes.
   */
  image?: string;
  /** The attacker's ultimate objective. */
  isTargetAsset?: boolean;
}

/**
 * How one active layer changes one attack step.
 * `blocks` and `limits` stop the attacker; `detects` does not.
 */
export interface ControlInteraction {
  controlId: string;
  outcome: 'blocks' | 'limits' | 'detects';
  /** Heading for the narration card when this control changes the step. */
  heading: string;
  /** Plain-English narration (1–3 sentences). */
  explanation: string;
  /** Honest note about what the control did *not* do. */
  caveat?: string;
  /** Learner-facing badge on the node, e.g. "Blocked", "Access limited". */
  stateLabel: string;
  /** Node state to apply. Defaults to blocked/protected/detected by outcome. */
  nodeState?: NodeState;
}

/** A security layer the journey can introduce. No price: this is not a shop. */
export interface SecurityControl {
  id: string;
  /** Full name, e.g. "Improve email filtering". */
  name: string;
  /** One or two words for the compact layer indicator, e.g. "Filtering". */
  shortName: string;
  type: ControlType;
  icon: IconName;
  /** The security function in five words, e.g. "Technology can prevent". */
  functionLabel: string;
  /** One verb for the closing chain: Filter → Recognise → Protect → Detect → Limit. */
  functionWord: string;
  /** One sentence, plain English. */
  description: string;
  /** Longer detail, revealed on demand rather than shown up front. */
  detail: string;
  /** Honest note about what this control cannot do. */
  limitation: string;
  /** One-line takeaway for the final summary. */
  lesson: string;
}

/**
 * A weakness revealed by the baseline attack, shown on the "Why did this
 * happen?" step — never before the learner has watched the attack succeed.
 */
export interface PostureItem {
  label: string;
  /** The one line the card shows by default. */
  explanation: string;
  status: 'weak' | 'partial';
  improvedByControlId: string;
  /** Expandable detail — kept off the default view to protect the density. */
  vulnerability: string;
  consequence: string;
  mitigation: string;
}

/** Which part of the journey a step belongs to, for the header progress. */
export type JourneyPhase = 'attack' | 'layers' | 'summary' | 'check';

/* ── The closing knowledge check ──────────────────────────────────────────── */

/**
 * Reserved for the narration pass. Nothing reads these yet; they exist so the
 * scripts have somewhere to live that is not component code.
 */
export interface QuizNarration {
  questionNarration?: string;
  correctFeedbackNarration?: string;
  incorrectFeedbackNarration?: string;
  explanationNarration?: string;
  /** e.g. `./audio/check-filtering.mp3`. */
  audio?: string;
}

export interface QuizOption {
  id: string;
  label: string;
  /** Technical term shown quietly beside the learner-facing wording. */
  note?: string;
  /**
   * Why this one is wrong — always specific to *this* choice at *this* point.
   * Required on every option that is not the answer: "Incorrect" teaches
   * nothing, and the learner is expected to try again.
   */
  feedback?: string;
}

export interface QuizQuestion {
  prompt: string;
  options: QuizOption[];
  correctId: string;
  /** One short line shown when the learner gets it right. */
  correctFeedback: string;
}

/**
 * One challenge: a situation on the attack path, "which control helps here?", and
 * then "how does it help?". Five of these — one per control — make up the
 * knowledge check. All of it is scenario data, so a new scenario writes its own.
 */
export interface QuizChallenge {
  id: string;
  /** The security control this challenge is about. */
  controlId: string;
  /** Where the situation sits on the path. Everything else fades back. */
  focusNodeId: string;
  /** The path as it stands for this situation. */
  path?: { nodeId: string; state: NodeState; label: string }[];
  /** One sentence setting up what is happening. */
  situation: string;
  /** "Which security control can help at this point?" */
  identify: QuizQuestion;
  /** "How does it help?" */
  explain: QuizQuestion;
  /** The short teaching line that closes the challenge. */
  completion: string;
  narration?: QuizNarration;
}

/**
 * Pacing metadata — how long a stage stays on screen, and whether the journey
 * leaves it on its own or waits for the learner.
 *
 * This lives in scenario data rather than in component code on purpose: the
 * story tells the interface how fast it should be read. When narration is added
 * later, `narrationAudio` and `pauseAfterNarration` can drive the same fields
 * without the state machine or any component changing shape.
 */
export interface StepPacing {
  /** `auto` moves itself along; `manual` waits for the learner. */
  progression?: 'auto' | 'manual';
  /** How long an automatic stage stays on screen, in milliseconds. */
  autoplayDuration?: number;
  /** Optional future transcript or authored narration reference. */
  narrationText?: string;
  /** Audio for this stage, e.g. `/assets/Audio/orig-email.mp3`. */
  narrationAudio?: string;
  /** Extra hold once narrated audio ends, in milliseconds. */
  pauseAfterNarration?: number;
  /**
   * The learner has something to do here, so the journey never plays past it.
   * Layer introductions, reflections and route changes set this.
   */
  requiresInteraction?: boolean;
}

/**
 * A visual that carries part of the teaching for a stage.
 *
 * The rule these follow: the picture shows *what happened*, the words say *why
 * it matters*. A stage with a visual says less, not more — the phishing screen
 * does not describe the email the learner can see.
 *
 * Sizes are the artwork's intrinsic pixels, so the browser reserves the space
 * before the file arrives and nothing shifts as stages play.
 */
export interface StageMedia {
  /** Path under `public/assets`, e.g. `./assets/02-phishing-email.png`. */
  src: string;
  /** What the learner should see — this is teaching content, not decoration. */
  alt: string;
  /** `wide` sits beneath the words; `side` sits beside them, in two columns. */
  layout?: 'wide' | 'side';
  /** Frames the visual in the stage's own state colour. */
  tone?: 'neutral' | 'watch' | 'good' | 'bad';
  /** The one teaching point that goes with the picture — why it matters. */
  noteTitle?: string;
  note?: string;
  /** A short label for the artwork itself, e.g. "Educational mock-up". */
  badge?: string;
  width: number;
  height: number;
  /** Only the first thing the learner sees should load eagerly. */
  eager?: boolean;
}

interface JourneyStepBase {
  id: string;
  phase: JourneyPhase;
  /** How this stage is paced. See `src/engine/pacing.ts` for the defaults. */
  pacing?: StepPacing;
  /** The visual this stage teaches with, if it has one. */
  media?: StageMedia;
  /** A concise learning point that can be shown with or without artwork. */
  teachingPoint?: {
    title?: string;
    text: string;
  };
  /**
   * Clears the path before this step. Each replay starts a fresh run so a
   * later event can never appear to overwrite an earlier layer's success.
   */
  resetsPath?: boolean;
  /** Small label above the card, e.g. "Replay" or "The attacker adapts". */
  tag?: string;
}

/** An attack event. The engine resolves it against the layers active so far. */
export interface AttackStepData extends JourneyStepBase {
  kind: 'attack';
  /** Fictional simulation timestamp. */
  time?: string;
  targetNodeId: string;
  /** Short name of the event for the final summary, e.g. "Credentials exposed". */
  eventLabel: string;
  /** Heading and narration when no active layer changes this step. */
  heading: string;
  narrative: string;
  caveat?: string;
  successNodeState: NodeState;
  successStateLabel: string;
  /** Layers that change this step, evaluated in precedence order. */
  interactions: ControlInteraction[];
  /** Extra line shown when an active layer stopped this step. */
  successNote?: string;
}

/**
 * A stand-in for artwork that has not been supplied yet.
 *
 * It reserves exactly the frame the real illustration will occupy — same width,
 * border, radius, background and shape — so dropping a `media` entry on the step
 * later replaces it without the screen moving or the component changing.
 */
export interface MediaPlaceholder {
  /** Quiet label inside the frame, e.g. "Exercise illustration". */
  label: string;
  icon?: IconName;
  /** The shape the future artwork will have, in intrinsic pixels. */
  width: number;
  height: number;
}

/**
 * One beat of the "how this part works" flow: add a control → replay the attack
 * → see what changes.
 */
export interface ExerciseFlowStep {
  icon: IconName;
  /** Two or three words, e.g. "Add a control". */
  label: string;
}

/**
 * A short instruction screen explaining how the next part of the exercise
 * works. It teaches the mechanic, not the content, and it always waits for the
 * learner: nothing here should start a layer on its own.
 */
export interface ExerciseStepData extends JourneyStepBase {
  kind: 'exercise';
  heading: string;
  lead: string;
  flow: ExerciseFlowStep[];
  actionLabel: string;
  /** Shown until `media` is supplied. Content metadata, not component code. */
  mediaPlaceholder?: MediaPlaceholder;
}

/** Introduces a security layer. Taking the action activates it. */
export interface DefenceStepData extends JourneyStepBase {
  kind: 'defence';
  controlId: string;
  /** e.g. "First layer: Improve email filtering". */
  title: string;
  /** e.g. "Add Email Filtering". */
  actionLabel: string;
}

/**
 * A short interstitial: the attacker adapting, or the scenario explicitly
 * branching to a hypothetical situation so a later layer can be demonstrated.
 */
export interface NoteStepData extends JourneyStepBase {
  kind: 'note';
  heading: string;
  narrative: string;
  caveat?: string;
  /** Button label when this note waits for the learner. Defaults to "Continue". */
  actionLabel?: string;
  /** Sets a node directly — used when the story states a new starting point. */
  nodeEffect?: { nodeId: string; state: NodeState; label: string };
}

/** The outcome card that closes the original attack. */
export interface OutcomeStepData extends JourneyStepBase {
  kind: 'outcome';
  heading: string;
  narrative: string;
  supportingText?: string;
  actionLabel: string;
  /** Records the path as it stood here, for the before/after comparison. */
  snapshotAs?: 'baseline';
}

/** The expandable weakness explanations. */
export interface WeaknessStepData extends JourneyStepBase {
  kind: 'weaknesses';
  heading: string;
  lead: string;
  actionLabel: string;
}

/** The closing summary — deliberately short, and it gives no answers away. */
export interface SummaryStepData extends JourneyStepBase {
  kind: 'summary';
  heading: string;
  lead: string;
  /** Caption under the original path, e.g. "Sensitive data exposed." */
  beforeLabel: string;
  beforeCaption: string;
  afterLabel: string;
  afterCaption: string;
  /** e.g. "Check what you learned". */
  actionLabel: string;
}

/** The knowledge check. The challenges themselves live on the scenario. */
export interface QuizStepData extends JourneyStepBase {
  kind: 'quiz';
  heading: string;
  lead: string;
}

/** The final screen, reached only once every challenge is complete. */
export interface CompletionStepData extends JourneyStepBase {
  kind: 'completion';
  heading: string;
  lead: string;
}

export type JourneyStep =
  | AttackStepData
  | ExerciseStepData
  | DefenceStepData
  | NoteStepData
  | OutcomeStepData
  | WeaknessStepData
  | SummaryStepData
  | QuizStepData
  | CompletionStepData;

/** A complete, self-contained teaching scenario. */
export interface Scenario {
  id: string;
  organisation: string;
  attackName: string;
  sector: string;
  headcount: string;
  /** Where the organisation is, for the scenario card's meta line. */
  region: string;
  /** The photograph that sets the scene on the intro screen. */
  hero?: StageMedia;
  /** Two short sentences setting the scene on the intro screen. */
  intro: string;
  /** Optional narrated pacing for the introduction before the journey begins. */
  introductionPacing?: StepPacing;
  summary: string;
  /** Label used for nodes the attack never reached. */
  notReachedLabel: string;
  nodes: ScenarioNode[];
  /** The layers this scenario teaches, in the order the journey introduces them. */
  controls: SecurityControl[];
  posture: PostureItem[];
  /** The whole progressive story, in order. */
  journey: JourneyStep[];
  /** The closing knowledge check, one challenge per control, in the same order. */
  knowledgeCheck: QuizChallenge[];
  /** The closing lesson. */
  finalMessage: string;
  finalSupport: string;
  /** Which parts of prevent → detect → limit → respond → recover were shown. */
  modelShown: string[];
  modelNotShown: string[];
  modelNote: string;
}

/** A scenario listed in the picker but not yet implemented. */
export interface ComingSoonScenario {
  id: string;
  organisation: string;
  attackName: string;
  summary: string;
  icon: IconName;
}
