# Module 02 narration

The recordings for **Ransomware & Recovery** live in this folder. They are wired
up in `src/modules/module2/narration.ts` and paced by
`src/modules/module2/pacing.ts`; `NARRATION_READY` in the first of those is the
single switch that mutes the whole module if it is ever needed.

Named after the scene, not numbered, so a re-record or a reorder does not turn
into a renaming exercise.

## Two kinds of track

**Set-up** plays when a scene arrives. On a narrative scene it carries the story
and the scene moves on when the recording finishes, after a short pause. On a
scene that asks the learner for something it sets the decision up and then
stops — the scene stays until the learner has done what it asked.

**Good practice** plays once a required interaction is genuinely complete. These
are deliberately *the same whatever the learner chose*: the personalised part of
the feedback — strong choice, reasonable trade-off, risky choice, and what the
decision cost — is on the screen, where it can be read against the decision that
was actually made. There is no per-answer audio, and there should not be: three
recordings per decision would have to be remade every time a wording changes.

### The incident

| File | Scene |
| --- | --- |
| `monday-morning.mp3` | A normal Monday at Meadowbank Services |
| `unfamiliar-sign-in.mp3` | The 08:51 sign-in nobody reviews |
| `attacker-explores.mp3` | The attacker moves through the account |
| `what-happens-next.mp3` | The learner's prediction |
| `data-leaves.mp3` | 3.8 GB transferred out |
| `staff-notice.mp3` | Staff start reporting problems |
| `systems-unavailable.mp3` | Systems go down |
| `the-real-timeline.mp3` | The incident began at 08:51, not 10:31 |

### What it costs

| File | Scene |
| --- | --- |
| `no-plan.mp3` | Nobody is sure what to do |
| `at-least-weve-got-backups.mp3` | The backup assumption |
| `the-weeks-after.mp3` | Day 1 → the following weeks |
| `run-it-again.mp3` | End of the first run |

### The managed run

| File | Scene |
| --- | --- |
| `what-changed.mp3` | The five things the organisation changed |
| `blocked-then-adapted.mp3` | First attempt blocked; the attacker adapts |
| `smaller-reach.mp3` | Least privilege |
| `the-alert.mp3` | Monitoring raises the alert — set-up |
| — | Prioritising under pressure — **no recording, see below** |
| `contained.mp3` | Containment |
| `telling-everyone.mp3` | Staff communication — set-up |
| `what-comes-back-first.mp3` | The recovery board — set-up |

### After a decision

| File | Plays when |
| --- | --- |
| `the-alert-good-practice.mp3` | The detection decision is committed |
| `two-things-now-good-practice.mp3` | The two priorities are committed |
| `telling-everyone-good-practice.mp3` | The communication decision is committed |
| `recovery-complete.mp3` | Every service has been restored |

### Closing

| File | Scene |
| --- | --- |
| `what-it-came-to.mp3` | The result |
| `same-attack-different-outcome.mp3` | The closing comparison |

The comparison narrates once and then stays put: it is the end of the module,
and leaving it is Replay or Return, both of which are the learner's to press.

## Scenes that follow the voice

Six scenes are cued to their recording rather than to a timer, so the picture
moves with the words: the attack path, the two staff channels, the timeline, the
consequences and the three beats of the second attempt. The cue times live in
`src/modules/module2/cues.ts`, along with what is being said at each one.

**They belong to these exact files.** They were measured, not estimated — each
recording decoded to 16 kHz mono, split at every pause over ~170 ms, and each
phrase put through speech recognition to find out what is in it; the times are
the onsets of those phrases, checked against real playback. Re-record a track
and its cues have to be measured again. A test compares each recording's real
length against the length the cues were measured from, so a swapped file fails
rather than quietly drifting.

Nothing cued is ever something the learner does. Cues drive storytelling and
reveals only — no cue selects, commits, inspects or completes anything.

## Missing: `two-things-now.mp3`

The set-up recording for the two-priorities scene was never delivered, so that
scene opens silently rather than borrowing another scene's voice. Nothing is
lost by it — the instruction, the six actions and the "2 of 2 chosen" counter
are all on screen — and the good-practice recording still plays once the learner
commits.

To add it: drop `two-things-now.mp3` in here and put the line back in
`SCENE_NARRATION` (`prioritisation: 'two-things-now.mp3'`), removing
`prioritisation` from `UNRECORDED_SETUP_SCENES`. Nothing else needs changing.

`two-things-now-tradeoff.mp3`, in the source folder, belongs to an older
per-answer design and is deliberately not used.

## Writing the script

Narration supports the screen; it never carries information that is only
available in audio. A learner working muted has to be able to complete and
understand the module, so every fact a recording states is also visible — and
every scene has a reading time in `pacing.ts` that takes over when narration is
off, missing or blocked.

Keep each scene to roughly the length of what is on screen — 15 to 30 seconds
for most, longer only for the timeline reveal, the closing consequences and the
good-practice explanations.
