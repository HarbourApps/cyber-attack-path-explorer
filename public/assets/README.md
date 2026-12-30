# Static assets

Anything dropped in this folder is copied to the site root under `/assets/` at
build time, so it can be referenced as `./assets/<file>` from `index.html` or as
`/assets/<file>` from a component.

## What is here

| File | Used by | Notes |
| --- | --- | --- |
| `favicon.svg` | `index.html` | Placeholder brand mark. Replace with a real logo when one exists — keep the filename and nothing else needs changing. |
| `01-sarah-office-intro.png` | Intro screen (`scenario.hero`) | The only image loaded eagerly. |
| `02-phishing-email.png` | `orig-email` stage | The inbox, at 09:14. |
| `08-sarah-follows-link.png` | `orig-click` stage | The link followed, and the page it opens. |
| `03-fake-sign-in-page.png` | `orig-credentials` stage | The fake sign-in page. Static illustration — never made interactive. |
| `09-attacker-account-access.png` | `orig-signin` stage | The sign-in succeeding. Account access, **not** detection — monitoring is four layers away. |
| `10-client-files-exposed.png` | `orig-files` stage | What the account could reach. |
| `11_defence_layers.png` | `exercise-intro` stage | How this part works: add a control, replay, see what changes. Words left, diagram right. |
| `04-login-monitoring-alert.png` | `add-monitoring` stage | The unusual-sign-in alert. |
| `05-least-privilege-access.png` | `add-least-privilege` stage | Which folders the account can and cannot open. |
| `06-attack-outcome-summary.png` | Summary screen | Before: the original incident. |
| `07-layered-defence-summary.png` | Summary screen | After: the same threats, met by layers. |

The numbers are the order the files were supplied, not the order they play. All
are 1448 × 1086 except the two summary visuals (1536 × 1024). Nothing points at
these files from a component: each is declared as `media` on its journey step
(or as `hero` on the scenario), so moving a visual to a different stage is a
data change.

## Module 02 — Ransomware & Recovery

`module2/` holds this module's own artwork, beside `module2/narration/`. Files
are named for the scene they belong to rather than numbered, the same convention
the narration uses, so a re-shoot or a re-order is not a renaming exercise.

| File | Scene | Shows |
| --- | --- | --- |
| `opening-normal-monday.png` | `opening` | An ordinary Monday, before anything happens. |
| `exploration-unaware-employee.png` | `exploration` | Priya works on, unaware her account is in use. |
| `warnings-staff-notice.png` | `warnings` | Colleagues around one monitor, realising something is wrong. |
| `ransomware-work-stops.png` | `ransomware` | The organisation stops working. |
| `confusion-response-unprepared.png` | `confusion` | Responding with no plan and nobody leading. |
| `backups-recovery-unprepared.png` | `backups` | Recovery proving harder than "we have backups". |
| `brief-prepared-organisation.png` | `brief` | The same office twelve months on, with a plan on the wall. |
| `compromise-approval-prompt.png` | `compromise` | An approval prompt nobody asked for. |
| `containment-response-prepared.png` | `containment` | The same people, now working to an agreed process. |
| `outcome-recovery-prepared.png` | `outcome` | The same comms room, recovering from a documented plan. |

Three of these are deliberate before/after pairs and should keep their framing
if either is ever replaced: opening ↔ brief, confusion ↔ containment, and
backups ↔ outcome.

All are 1536 × 1024 except `confusion-response-unprepared.png`, which is
1448 × 1086. Both sizes are declared in `SCENE_IMAGES` in
`src/modules/module2/content.ts`, and a test checks the declarations against the
frame — the figure draws with `object-fit: contain`, so a wrong number shows up
as a letterbox rather than a crop.

The alerts, evidence panels, attack map, timeline, decision screens, recovery
exercise and final comparison carry no artwork on purpose: those screens build
their own visual out of real interface, and a picture beside them would compete
with the thing the learner is meant to be reading.

The five original-attack stages now run as a picture sequence — the message
arrives, the link is followed, the credentials are entered, the account is
accessed, the files are reached — and a test asserts each beat keeps a visual of
its own.

### Adding or replacing a stage visual

```ts
media: {
  src: './assets/02-phishing-email.png',
  alt: 'What the learner should see — this is teaching content, not decoration.',
  layout: 'wide',      // 'wide' under the words, 'side' beside them
  tone: 'bad',         // frames it in the stage's state colour
  noteTitle: 'Educational mock-up',
  width: 1448,
  height: 1086,
}
```

`width`/`height` are required: they set the aspect ratio that reserves the box
before the file arrives, so a stage never reflows under a learner mid-read.

## Icons

All in-app icons are **inline SVG**, defined in
`src/components/icons/Icon.tsx`, not files in this folder. They inherit
`currentColor` so they pick up node/state colours automatically.

To swap in a designed icon set, replace the paths in that one file — every
call site uses `<Icon name="…" />` and does not need to change.

## Illustrations for the attack path

Every stage on the attack path currently uses an icon placeholder. To replace
one with real artwork (an avatar for Sarah, a phishing-email illustration, a
Microsoft 365 visual, and so on):

1. Drop the file here with a descriptive name — `sarah.svg`,
   `phishing-email.webp`, not `img1.png`.
2. Add an `image` field to that node in the scenario data file:

   ```ts
   { id: 'employee', label: 'Sarah', icon: 'employee', image: './assets/sarah.svg' }
   ```

That is the whole change. `AttackPath` renders the image in place of the icon,
the `icon` value stays as the fallback, and no component or page layout needs
touching. Square artwork works best — it is drawn at 72% of the node tile.

SVG, PNG and WebP all work. No third-party or externally hosted imagery is used
anywhere in this project.
