# Attack Path Explorer

Developed by Harbour Apps — free, interactive
cybersecurity education for everyone.

**[Launch the live application](https://harbourapps.co.uk/cyber-attack-path-explorer/)**

- Two interactive, narrated learning modules
- 250 automated tests passing
- React, TypeScript and Vite
- No registration or external APIs required
- Open source under the MIT licence

Community contributions, educational feedback and
suggestions for future scenarios are welcome.

An interactive cyber-risk learning tool for **non-technical audiences** —
employees, managers and small-business owners.

The app opens on a **module library** with two scenarios. Each is a continuous
visual story rather than a dashboard.

**Module 01 — Email Compromise.** An attack succeeds against a fictional
accountancy firm, the learner finds out why, and then five security layers are
introduced **one at a time, at the point each one's purpose becomes obvious** —
each replayed immediately so the learner sees exactly what it changed.

**Module 02 — Ransomware & Recovery.** The same incident is played twice. First
as it happens to an unprepared organisation; then again, with better controls
and the learner making the response decisions. The closing comparison is built
from those decisions, so the two endings genuinely differ.

There is no budget, no prices and no defence shop. There is no score, mark or
percentage anywhere. The learner is not choosing products; they are watching an
organisation become gradually more resilient.

> All organisations, people, events and timestamps are fictional. Nothing here
> performs, tests or interacts with any real system.

---

## Running it

```bash
npm install
```

```bash
npm run dev
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on <http://localhost:5173> |
| `npm run build` | Type-checks and builds a static bundle into `dist/` |
| `npm run preview` | Serves the built bundle locally |
| `npm test` | Runs the journey, pacing, check and Module 02 outcome tests |
| `npm run typecheck` | TypeScript project build, no emit |

Entirely client-side: no backend, database, authentication or external APIs.
`dist/` drops onto any static host, and `base: './'` means it also works from a
sub-folder of a portfolio site.

---

## Module 01 — the journey

```
Meet Sarah
  ↓
The attack succeeds — data exposed
  ↓
Why did this happen?          (four weaknesses, one selected at a time)
  ↓
Build the defence layers      (how this part works: add → replay → see)
  ↓
Layer 1  Email filtering      → replay → the original message never arrives
  ↓                             "The attacker adapts…"
Layer 2  Security awareness   → replay → Sarah reports the request
  ↓                             "Another route…"  (password exposed elsewhere)
Layer 3  MFA                  → replay → the exposed password is not enough
  ↓                             "What if access still occurs?"  (hypothetical)
Layer 4  Login monitoring     → replay → access occurs, and is DETECTED
  ↓
Layer 5  Limit file access    → replay → the client files stay out of reach
  ↓
Layers changed the outcome    (before and after, and one action)
  ↓
Check what you learned        (five challenges — which layer, and how it helps)
  ↓
You rebuilt the defence layers
```

The story plays itself. Straightforward events — an email arriving, a link
being followed, a layer blocking something, the attacker trying another route —
run to the end of their narration and move on. The journey stops only where the
learner has something to do: ten actions in all, from **Start Scenario** to
**Check what you learned**. Everything stays inside a single desktop viewport,
and a compact layer indicator across the top fills in as the organisation gains
each protection.

Every stage is narrated. Where a stage plays itself, the audio `ended` event is
the clock — the configured `autoplayDuration` is only what a silent run gets —
and where the learner has something to do, the clip plays and the screen stays
put. Narration never presses a button: no layer is ever added, and no answer is
ever chosen, by a clip finishing.

A single control bar under the story card carries the transport: **previous
stage · pause/resume · next stage · replay this stage · narration on/off ·
speed** (0.5× / 1× / 1.5× / 2×), so automatic progression can always be taken
back by the learner. It sits below the card rather than beside the attack path,
which is a diagram to read rather than something to press; the layer chips and
"Layer 2 of 5" stay at the top, where they describe where the learner is. Every
story screen — the stages, the weaknesses, the summary and the knowledge check
— carries the same bar in the same place. Stepping back is safe because
`resolveJourney` is a pure function of the index — an earlier stage resolves
exactly as it did the first time, and a layer stepped back over stops counting
again. Changing speed restarts the current stage at the new pace, so the
progress line and the timer always agree.

Each replay **resets the path** and runs again from a clean state, so a later
event can never appear to undo an earlier layer's success.

The five layers are five different security functions, which is the point of
the scenario:

| Layer | Function |
| --- | --- |
| Email filtering | Technology can prevent |
| Security awareness | People can recognise |
| MFA | Identity controls can protect |
| Login monitoring | Monitoring can detect |
| Limit file access | Permissions can limit damage |

---

## Module 02 — the incident

The same attack, played twice, with a five-step progress indicator:
**Incident → Impact → Response → Recovery → Comparison**.

```
The Incident                  (unprepared — the learner observes and inspects)
  08:42  A normal Monday at Meadowbank Services
  08:51  A sign-in nobody reviews            → Inspect
  09:04  The attacker's route, node by node  → follow it
         What do you think happens next?     (a prediction, never scored)
  09:46  3.8 GB leaves the organisation      → Inspect
  10:18  Staff start noticing
  10:31  Systems stop working
         The real timeline — inside for 1h 40m
  ↓
Impact
  No plan, no agreed contacts, no second channel
  "At least we've got backups"               → Begin Recovery
  Day 1 · Day 3 · Day 6 · Week 2 · the weeks after
  ↓
Change the Outcome            (prepared — the learner decides)
  The five things that changed
  08:51  First attempt blocked — the attacker adapts and gets in anyway
  09:06  Least privilege: reached two things, refused three
  09:18  Monitoring raises an alert          → DECISION: disable / investigate / watch
  09:30  Two immediate actions, from six     → DECISION
         Containment — damage done, spread stopped
  09:55  Telling 320 people                  → DECISION
  ↓
Recovery
  The recovery board: order six services against their dependencies → DECISION
  What the incident came to
  ↓
Comparison
  Same attack, different outcome — both timelines, eight measures, and the
  reasons drawn from the learner's own decisions
```

Controls in this module are never allowed to make the attack go away. One route
in is blocked and the attacker finds another; monitoring detects but does not
decide; containment still leaves damage behind. That is the lesson: a control
does not have to make an attack impossible to be worth having.

---

## Architecture

Content, simulation logic and presentation are three separate layers. A new
Module 01 scenario is a data file — no component changes.

```
src/
├── engine/                 ← Module 01 rules, no React
│   ├── types.ts            Domain model: nodes, journey steps, controls, pacing
│   ├── resolve.ts          Control precedence
│   ├── pacing.ts           Which stages play themselves, and for how long
│   ├── quiz.ts             The knowledge-check flow, as a pure state machine
│   └── journey.ts          Resolves the journey; summarises what each layer did
├── content/scenarios/      ← teaching content, no logic
│   ├── harbourAccountancy.ts
│   ├── harbourAccountancy.check.ts   The five closing challenges
│   └── index.ts            Scenario registry + coming-soon list + disclaimer
├── modules/
│   ├── registry.ts         The module library's cards
│   ├── module1/Module1.tsx Module 01: intro ↔ journey, journey index, playback
│   └── module2/            Module 02: Ransomware & Recovery
│       ├── Module2.tsx     Scene index, decisions, gating and the transport
│       ├── flow.ts         The scene order, tones, phases and which ones gate
│       ├── content.ts      Meadowbank: systems, staff, alerts, evidence, copy
│       ├── narration.ts    Scene → narration asset, and the one flag that
│       │                   turns narration on once the recordings exist
│       ├── run2.ts         The managed run's decisions: the three feedback
│       │                   categories, what each choice bought and cost, and
│       │                   the progressive recovery dependencies
│       ├── outcome.ts      Decisions → measures, live and final. Pure, tested
│       ├── components.tsx  Stage frame, system board, access map, evidence,
│       │                   chat feed, choices, timeline, measures, scene image
│       ├── useReveal.ts    Scene pacing: reveal a list one item at a time,
│       │                   under the transport's pause and speed
│       ├── RunOne.tsx      The incident, as it happens to the unprepared
│       ├── RunTwo.tsx      The same incident, with the learner deciding
│       ├── RecoveryBoard.tsx  Restore order against dependencies
│       └── Comparison.tsx  The outcome, then the two runs side by side
├── screens/
│   ├── ModuleLibrary.tsx   The first screen: two selectable scenarios
│   ├── IntroScreen.tsx     Title, scenario, neutral path, one button
│   ├── JourneyScreen.tsx   Plays every attack / layer / transition step
│   ├── WhyScreen.tsx       The four weaknesses, one selected at a time
│   ├── ResultsScreen.tsx   Before and after, and one action
│   ├── QuizScreen.tsx      One challenge at a time, on the attack path
│   └── CompletionScreen.tsx  Filter → Recognise → Protect → Detect → Limit
├── components/
│   ├── AppShell.tsx        Header, progress stepper, footer, disclaimer
│   ├── AttackPath.tsx      The five-stage diagram (used by every screen)
│   ├── StageFigure.tsx     Stage artwork + its full-size view
│   ├── LayerTrack.tsx      Compact "layers in place" indicator
│   ├── icons/Icon.tsx      Whole inline-SVG icon set
│   └── ui/                 Modal, playback controls + timer, focus + prefetch hooks
├── styles/                 tokens · base · ui · path · screens · library · module2
└── App.tsx                 Library ↔ Module 01 ↔ Module 02
tests/journey.test.ts       The engine, the content and the claims it makes
tests/pacing.test.ts        What plays itself, what waits, and reading times
tests/quiz.test.ts          The check's flow, and what its answers teach
tests/module2.test.ts       That Module 02's decisions actually change the ending
public/assets/              Static assets + a README on replacing them
```

### How Module 02 keeps its state

`Module2.tsx` holds one index into a flat list of stages, plus a
`Module2Decisions` record: the prediction, the response choice, the two
prioritised actions, the staff-communication choice and the restore order.
Nothing else survives between stages — every stage is a separate component
type, so moving on unmounts it and a half-finished reveal cannot leak forward.

`computeOutcome(decisions)` in `outcome.ts` is a **pure function**. It turns
those choices into the measures the closing screens read back: detection time,
dwell time, systems affected, data exposed, containment, response
effectiveness, recovery readiness and days of disruption — plus the
plain-language notes explaining why. The figures are illustrative rather than
predictive; what `tests/module2.test.ts` locks is that they stay *internally
consistent* with what the learner did, and that no combination of choices ever
produces an ending worse than the unprepared run.

Replay remounts the module from `App.tsx` with a fresh key and reset
decisions, so nothing carries over.

### How Module 02 is driven

Both modules share one transport: the `usePlayback` hook and the
`PlaybackControls` component. It sits in the same place on every Module 02
scene — Previous, Pause, Next, Replay, narration on/off, and a speed control
offering 0.75× / 1× / 1.25× / 1.5×.

It drives two things at once. The obvious one is narration. The other is the
scene's own pacing: staff messages arriving, a timeline assembling, a status
board failing one system at a time. `useReveal` reads the transport through
`ScenePacingContext`, so Pause stops the incident developing and the speed
control changes how fast it does — which means every control is real for a
learner working muted, and stays real once the recordings land.

Scenes never advance themselves (`durationMs: null`). Moving between them is
always the learner's, and **narration never gates anything**. What can gate a
scene is an interaction: the sign-in has to be inspected, the attacker's route
followed, the prediction made, the status board refreshed, the recovery started,
and each of run two's decisions taken. Those scenes are marked `gated` in
`flow.ts`; the scene component reports the interaction done, `Next` unlocks, and
a line under the controls says why it was locked. Completed gates are
remembered, so stepping back to re-read something does not lock the way forward
again.

Because the transport owns progression, no scene carries a "Continue" button. A
button inside a scene always means an action inside the incident — Inspect,
Refresh system status, Begin Recovery, Commit, Confirm — never "next".

### How the managed run works

Four decisions, not a questionnaire: **detect → contain → respond → recover**,
with short incident scenes between them. Each one follows the same shape —
situation, choice, an explicit **commit**, then feedback and consequence.

Nothing is marked correct or incorrect. Every option is judged on one of three
categories — **strong choice**, **reasonable trade-off**, **risky choice** —
and every judgement states what the decision bought *and* what it cost,
including the strong ones. The category is always carried by an icon and words
as well as colour.

A status panel sits above every scene of the run, showing attacker access,
systems affected, data exposed, time inside and recovery readiness. It reads
`metricsAt(decisions, checkpoint)` for the current point and the one before it,
so a committed decision shows its own effect in place — `0.2 GB → 1.9 GB`,
`Restricted → Closed`. Both that panel and the final comparison read the same
containment arithmetic, so what the learner watches change during the incident
is exactly what the comparison totals up at the end.

Recovery is discovered rather than sorted. The learner is asked what comes back
first, then next, four times; reaching for a service whose dependencies are not
back is refused with the dependency drawn out, costs a little time, and they
choose again. The last two services follow on their own.

### Adding Module 02's narration

`public/assets/module2/narration/README.md` lists the expected file names, one
per scene. Drop the recordings in, set `NARRATION_READY = true` in
`src/modules/module2/narration.ts`, and that is the whole change: no screen and
no scene component needs editing.

Narration is optional by design. Everything a recording says is also on screen,
so a learner who keeps the module muted can complete and understand it.

### How the engine works

`resolveJourney(scenario, index)` is a **pure function of the step index**. The
layers active at any point are simply the defence steps the learner has already
passed, so the same index always produces the same state — no hidden mutation,
and every claim on screen traces back to a resolved step.

Journey steps are data, one of nine kinds:

| Kind | What it does |
| --- | --- |
| `attack` | An attack event, resolved against the layers active so far |
| `exercise` | A short instruction screen — how the next part works |
| `defence` | Introduces a layer; taking the action activates it |
| `note` | A transition or an explicitly-labelled hypothetical branch |
| `outcome` | The outcome card that closes the original attack |
| `weaknesses` | The four weaknesses, with one explained at a time |
| `summary` | The before-and-after comparison |
| `quiz` | The knowledge check — five challenges |
| `completion` | The closing chain and lesson |

Every step also carries optional `pacing`, which is what makes the journey play
itself:

| Field | Meaning |
| --- | --- |
| `progression` | `auto` leaves on a timer, `manual` waits for the learner |
| `autoplayDuration` | How long an automatic stage stays on screen (ms) |
| `requiresInteraction` | The learner has something to do — never played past |
| `narrationAudio` | The clip for this stage, e.g. `/assets/Audio/intro_layer.mp3` |
| `narrationText` | Optional transcript reference |
| `pauseAfterNarration` | Extra hold once the audio ends (ms; defaults to 900) |

Narration is authored in one place — the `AUDIO` map at the top of the scenario
file — and pointed at each stage from its `pacing`. The filenames are quoted
exactly as the files sit in `public/assets/Audio/`, typos and stray spaces
included, because renaming a file rather than matching it is how a clip goes
missing in a build. `usePlayback` owns the single audio element: one clip plays
at a time, and if a file cannot load it logs a warning naming the file and the
stage falls back to its configured duration rather than freezing.

The next stage is simply the next entry in `journey` — the story is linear, so
no step needs to name its successor. `resolveStepPacing()` supplies the
defaults and enforces the one rule data cannot override: `exercise`, `defence`,
`weaknesses`, `outcome`, `summary`, `quiz` and `completion` steps always
wait for the learner. Pacing decides *when* a stage is left, never *what* it
resolved to — a test asserts that stripping every `pacing` field produces an
identical journey.

For an `attack` step, active interactions resolve in precedence order:

| Outcome | Control type | Effect | Node reads |
| --- | --- | --- | --- |
| `blocks` | preventive, human | The attempt fails | **Blocked** / **Reported** |
| `limits` | limiting | It happens but yields nothing | **Access limited** |
| `detects` | detective | It **still succeeds**, an alert fires | **Accessed — detected** |

`detects` never stops an attacker. That separation is the main lesson the
engine exists to teach.

### Learner-facing state labels

Generic engine states (`compromised`, `blocked`, `protected`, `detected`) stay
internal. What the learner reads comes from the scenario data, so a node says
**Delivered**, **Credentials exposed** or **Accessed — detected** rather than
labelling everything "compromised". One status has one wording: the credential
node reads **Credentials exposed** everywhere it appears, in the journey and in
the knowledge check.

### The visuals

Artwork is declared as `media` on the journey step (and `hero` on the scenario)
so a picture can be moved, replaced or re-paced without a component changing.
Every beat of the original attack carries one, so the incident reads as a
sequence rather than as narration with occasional pictures:

| Asset | Stage | Composition |
| --- | --- | --- |
| `01-sarah-office-intro.png` | Intro screen | Two columns; the photo fades into the page on its left edge |
| `02-phishing-email.png` | `orig-email` | Two columns, image left |
| `08-sarah-follows-link.png` | `orig-click` | Two columns, image left |
| `03-fake-sign-in-page.png` | `orig-credentials` | Two columns, with an "Educational mock-up" label beside the heading |
| `09-attacker-account-access.png` | `orig-signin` | Two columns; the sign-in succeeding, not an alert |
| `10-client-files-exposed.png` | `orig-files` | Two columns, image left |
| `11_defence_layers.png` | `exercise-intro` | Two columns **mirrored**: words left, diagram right |
| `04-login-monitoring-alert.png` | `add-monitoring` | Two columns, amber |
| `05-least-privilege-access.png` | `add-least-privilege` | Two columns, green |

The image is on the left and the words on the right, at roughly 57/43 — the one
exception is the `exercise-intro` instruction screen, which mirrors it so the
instructions read first.

A step can declare a `mediaPlaceholder` instead of `media`: the same panel —
width, height, ratio, border, radius and surface — holding a quiet label until
the artwork exists. `exercise-intro` used one until `11_defence_layers.png`
arrived; giving a step a normal `media` entry is the whole of that swap.

The rule they follow: **the picture shows what happened, the words say why it
matters**. A stage with a visual says *less*, not more — the phishing stage does
not describe an email the learner can see, and the fake sign-in page carries the
"educational mockup" explanation inside the artwork, so the interface only
repeats the label.

Every visual is static. The buttons drawn inside them ("Investigate alert",
"Sign in") belong to the picture; the only control the application adds is
**Enlarge**, which opens the artwork full size.

`StageFigure` sizes by height with the width following the artwork's own ratio,
so nothing distorts and nothing reflows: the intrinsic `width`/`height` from the
data reserve the box before the file arrives. Stage artwork is fetched a few
stages ahead (`usePrefetchMedia`) because the stages are timed — a picture that
starts downloading when its stage appears can arrive after the learner has moved
on.

### The knowledge check

The scenario ends by asking the learner to retrieve what they watched, rather
than by listing it back to them. `knowledgeCheck` on the scenario holds five
challenges — one per layer, in the order the layers were met — and each one puts
a situation back on the attack path, asks **which layer helps here**, then **how
does it help**.

`engine/quiz.ts` is the whole flow, as a pure state machine: `answer()` matches
by option id (never by the position a shuffled list put it in), a right answer
moves `identify → explain → confirmed`, and a wrong one leaves the phase where
it is and returns that option's own explanation of where the control *does*
belong. There is no score, no percentage and no lock-out; a learner can answer
as many times as they like, and completion is simply "all five done".

Two content rules make the check teach rather than test:

- Every wrong option is a control the learner has genuinely met, placed where it
  does not apply, and every one explains where it belongs instead.
- The tempting overstatements are deliberately on the list — "guarantees
  employees will never fall for phishing", "automatically prevents every unusual
  sign-in" — because prevention/detection/limitation is the distinction the
  whole scenario exists to teach. Tests assert those stay wrong, and that the
  right answers never overstate what a control does.

The check is narrated once. `quiz_intro.mp3` sits on the `quiz` step, and the
whole check is a single journey stage, so the introduction plays when the
learner first arrives and never again between challenges. The questions,
replies and explanations are deliberately silent — a learner reading an answer
back should not be talked over.

`QuizNarration` fields (`questionNarration`, `correctFeedbackNarration`,
`incorrectFeedbackNarration`, `explanationNarration`) are reserved on each
challenge so per-question narration scripts have somewhere to live that is not
component code. Nothing reads them yet.

### The closing summary

`summariseLayers()` walks the resolved journey and emits one row per layer that
actually changed an outcome, carrying that step's own event label and result. A
layer cannot appear against an event it did not affect, and nothing on the
summary is authored separately from what happened.

There are no scores, percentages, badges or costs anywhere in the app.

---

## Adding a new scenario

1. Copy `src/content/scenarios/harbourAccountancy.ts` and edit the data:
   `nodes` (the path), `controls` (the layers this scenario teaches),
   `posture` (the weaknesses, with their expandable
   vulnerability/consequence/mitigation text), and `journey` — the ordered
   story, with a `defence` step wherever a layer should be introduced and an
   `attack` step wherever it should be tested.
2. Write its `knowledgeCheck`: five challenges, one per control, each with a
   situation on the path, the two questions, and an explanation on every wrong
   option saying where that control belongs instead.
3. Register it in `src/content/scenarios/index.ts` and remove its entry from
   `comingSoonScenarios` if it had one.

Nothing else. A scenario can have any number of stages, any number of layers,
and a completely different progressive journey — the components render whatever
the data describes.

`tests/journey.test.ts` includes data-integrity checks a new scenario can be
pointed at: every step references a real node and control, every layer is
introduced before anything relies on it, step ids are unique, narration stays
under three sentences, and no weakness explanation is repeated in a layer
introduction.

## Replacing the artwork

Icons are inline SVG in `src/components/icons/Icon.tsx`. To use real
illustrations for path stages, drop files in `public/assets` and add an `image`
field to the node in the scenario data — see `public/assets/README.md`. No
component or layout changes are needed.

---

## Design and accessibility

Light SaaS-style interface: navy typography, blue/teal accents, green for
blocked and protected, amber for detected, red used sparingly for exposure. The
attack path is the visual centrepiece — the current stage glows, travelled
connectors fill in red, a shield marks where the chain broke, and stages the
story has not reached stay faded.

- **State is never colour alone.** Every node carries a written label and a
  distinct icon shape.
- Semantic HTML, skip link, visible focus rings, `aria-expanded` on the
  expandable weaknesses and layer details, `aria-live` on the changing card,
  Escape-to-close and focus management on dialogs.
- `useActionFocus` keeps the primary action focused as each card changes, so
  the whole journey can be walked by pressing Enter — but it never takes focus
  from a details toggle, or from the playback controls, that the learner is
  actually using.
- Automatic progression can always be stopped: Pause, Resume and replay-this-
  stage are ordinary buttons in the tab order, and no automatic stage moves
  focus.
- `prefers-reduced-motion` disables all animation. The stage-progress line is
  hidden rather than forced to complete instantly, and every state change still
  happens — just without movement.
- The viewport-locked layout applies from 900×620 upwards; below that the shell
  falls back to normal page scrolling so nothing is ever clipped on a phone, a
  short window or at large text sizes. The attack path scrolls horizontally on
  narrow screens.

## Educational accuracy

Every explanation is defensive. The scenario states that a different or more
capable attempt exists without ever describing how one would work — there are
no procedural details for evading filtering, bypassing MFA, stealing
credentials or evading monitoring anywhere in the content, and a test asserts
it.

When a layer works, the app says so explicitly ("The first attack no longer
works"). The story only continues because it *announces* that it is branching
to demonstrate the next layer — never because the attacker defeated the last
one:

> The phishing attempt failed. To demonstrate another security layer, the
> scenario now assumes Sarah's password becomes exposed through a different
> route.

> The password-based sign-in attempt failed. No security control is perfect, so
> to demonstrate why the remaining layers matter, the scenario now explores what
> would happen if account access nevertheless occurred.

The claims themselves stay accurate:

- Filtering reduces exposure but does not stop every malicious email.
- Awareness improves recognition but is not guaranteed — the deterministic
  outcome is stated on screen as an educational example, not a promise.
- MFA is strong identity protection, not a universal solution. It does not stop
  a password being exposed; it stops the exposed password being enough.
- Monitoring detects activity; it does not necessarily block it.
- Least privilege limits consequences rather than preventing compromise.

The closing message is *prevent → detect → limit*. Respond and Recover are
named as the rest of the picture and explicitly marked as **not simulated** —
there is no fake functionality standing in for them.

## Known limitations

- One playable scenario. The other three are labelled *Coming soon* in the
  picker and are not clickable — no fake functionality.
- Progress is held in memory only; a refresh restarts the journey.
- The journey is a single guided path. There is no branching on learner choice,
  which is deliberate: the point is the layered lesson, not an optimisation
  exercise.
- The scenario models an external attacker throughout. Insider misuse of
  legitimate access is a different threat model and belongs in its own
  scenario; it is deliberately not mixed in here.
- Conditional access and other more advanced identity controls are left out of
  this introductory scenario on purpose.
