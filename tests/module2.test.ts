/**
 * Module 02 — outcome tests.
 *
 * These lock the promise the module makes to the learner: that the decisions
 * are real. Every measure the comparison screen shows has to move when the
 * choices behind it move, stay put when they do not, and reset completely on a
 * replay — otherwise the final screen is decoration rather than a result.
 */

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import {
  CORE_SYSTEMS,
  GOOD_PRACTICE_PATH,
  GOOD_PRACTICE_PATH_NOTE,
  PRIORITY_ACTIONS,
  RECOVERY_IDEAL_ORDER,
  RECOVERY_SERVICES,
  RUN1_CONFUSION,
  RUN1_CONSEQUENCES,
  RUN1_PATH,
  RUN1_TIMELINE,
  RUN1_WARNINGS,
  DETECTION_CHOICES,
  SCENE_IMAGES,
  STAFF_CHOICES,
  SYSTEM_PURPOSES,
} from '../src/modules/module2/content.ts';
import {
  cueCountAt,
  SCENE_CUES,
  SILENT_MAX_GAP_MS,
} from '../src/modules/module2/cues.ts';
import { checkpointFor, FINAL_SCENE_ID, FLOW, PHASES, RATES } from '../src/modules/module2/flow.ts';
import {
  chooseOption,
  completeRecovery,
  dependencyChain,
  DETECTION_FEEDBACK,
  DETECTION_GOOD_PRACTICE,
  GOOD_PRACTICE_HEADING,
  nextRecoveryPrompt,
  PREFERRED_PRIORITIES,
  PRIORITY_FEEDBACK,
  PRIORITY_GOOD_PRACTICE,
  QUALITY_LABEL,
  recoveryOrderNotes,
  RECOVERY_CONTEXT_NOTE,
  RECOVERY_MECHANIC,
  RECOVERY_RESPONSES,
  reviewPriorities,
  STAFF_FEEDBACK,
  STAFF_GOOD_PRACTICE,
  type DecisionFeedback,
  type GoodPractice,
} from '../src/modules/module2/run2.ts';
import {
  NARRATION_READY,
  RESOLUTION_NARRATION,
  SCENE_NARRATION,
  UNRECORDED_SETUP_SCENES,
  narrationFor,
  resolutionNarrationFor,
} from '../src/modules/module2/narration.ts';
import { POST_NARRATION_DELAY, resolveScenePacing } from '../src/modules/module2/pacing.ts';
import {
  CHECKPOINTS,
  comparisonRows,
  computeOutcome,
  formatDuration,
  initialDecisions,
  metricsAt,
  reviewRecoveryOrder,
  RUN1_FACTS,
  type DetectionId,
  type Module2Decisions,
} from '../src/modules/module2/outcome.ts';

const decide = (patch: Partial<Module2Decisions>): Module2Decisions => ({
  ...initialDecisions,
  ...patch,
});

/**
 * How long an MP3 actually runs, counted from its own frame headers.
 *
 * File size divided by bit rate is a guess — tags and encoder padding put it out
 * by a second, which is the difference between a cue landing on a word and
 * landing on the next sentence. This counts MPEG-1 Layer III frames, each of
 * which carries exactly 1,152 samples.
 */
function mp3Duration(path: URL): number {
  const bytes = readFileSync(path);
  const RATES_KBPS = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
  const SAMPLE_RATES = [44100, 48000, 32000];

  let at = 0;
  if (bytes.subarray(0, 3).toString() === 'ID3') {
    at = 10 + ((bytes[6] << 21) | (bytes[7] << 14) | (bytes[8] << 7) | bytes[9]);
  }

  let seconds = 0;
  while (at < bytes.length - 4) {
    const isFrame = bytes[at] === 0xff && (bytes[at + 1] & 0xe0) === 0xe0;
    const version = (bytes[at + 1] >> 3) & 3;
    const layer = (bytes[at + 1] >> 1) & 3;
    const rateIndex = (bytes[at + 2] >> 4) & 15;
    const sampleIndex = (bytes[at + 2] >> 2) & 3;
    const padding = (bytes[at + 2] >> 1) & 1;

    if (!isFrame || version !== 3 || layer !== 1 || rateIndex === 0 || rateIndex === 15 || sampleIndex === 3) {
      at += 1;
      continue;
    }

    const sampleRate = SAMPLE_RATES[sampleIndex];
    seconds += 1152 / sampleRate;
    at += Math.floor((144 * RATES_KBPS[rateIndex] * 1000) / sampleRate) + padding;
  }

  return seconds;
}

/** A complete, sensible run — the baseline the variations are measured against. */
const GOOD_RUN = decide({
  prediction: 'steal',
  detection: 'disable',
  priorities: ['isolate', 'backups'],
  staffAction: 'alt-channel',
  recoveryOrder: [...RECOVERY_IDEAL_ORDER],
});

/** Plays the progressive recovery exercise, always taking the best option. */
function playRecovery(picks: 'best' | 'blocked-then-best' = 'best') {
  let restored: string[] = [];
  let missteps = 0;

  for (let guard = 0; guard < 20; guard++) {
    const prompt = nextRecoveryPrompt(restored);
    if (!prompt) break;

    if (picks === 'blocked-then-best') {
      const blocked = prompt.options.find((o) => o.state === 'blocked');
      if (blocked) missteps += 1;
    }

    const best = prompt.options.find((o) => o.best);
    assert.ok(best, 'every prompt offers something that can actually come back');
    restored = [...restored, best.id];
  }

  return { order: completeRecovery(restored), missteps };
}

describe('the scenario data the outcome depends on', () => {
  it('offers the three response decisions the module documents', () => {
    assert.deepEqual(
      DETECTION_CHOICES.map((c) => c.id),
      ['disable', 'investigate', 'monitor'],
    );
  });

  it('offers six priority actions, of which the learner may take two', () => {
    assert.equal(PRIORITY_ACTIONS.length, 6);
    assert.equal(new Set(PRIORITY_ACTIONS.map((a) => a.id)).size, 6);
  });

  it('offers three staff-communication choices', () => {
    assert.equal(STAFF_CHOICES.length, 3);
  });

  it('has a documented recovery order covering every service exactly once', () => {
    assert.equal(RECOVERY_IDEAL_ORDER.length, RECOVERY_SERVICES.length);
    assert.deepEqual(
      [...RECOVERY_IDEAL_ORDER].sort(),
      RECOVERY_SERVICES.map((s) => s.id).sort(),
    );
  });

  it('never asks for a service before something it depends on', () => {
    assert.deepEqual(reviewRecoveryOrder(RECOVERY_IDEAL_ORDER).violations, []);
  });
});

describe('the shape of the incident', () => {
  const ids = FLOW.map((s) => s.id);

  it('runs the first incident, then the managed one, then the comparison', () => {
    assert.deepEqual(
      FLOW.map((s) => s.part).filter((part, i, all) => part !== all[i - 1]),
      ['run1', 'run2', 'close'],
    );
    assert.equal(FLOW[FLOW.length - 1].id, FINAL_SCENE_ID);
  });

  it('keeps the first run in the order the scenario depends on', () => {
    assert.deepEqual(
      FLOW.filter((s) => s.part === 'run1').map((s) => s.id),
      [
        'opening',
        'initial-access',
        'exploration',
        'prediction',
        'exfiltration',
        'warnings',
        'ransomware',
        'timeline',
        'confusion',
        'backups',
        'consequences',
        'handover',
      ],
    );
  });

  it('names every scene once', () => {
    assert.equal(new Set(ids).size, ids.length);
  });

  it('moves through the phases in order, never backwards', () => {
    const order = PHASES.map((p) => p.id);
    let at = 0;
    for (const scene of FLOW) {
      const phaseAt = order.indexOf(scene.phase);
      assert.ok(phaseAt >= at, `${scene.id} goes back to ${scene.phase}`);
      at = phaseAt;
    }
    assert.equal(at, order.length - 1, 'the last scene is the comparison');
  });

  it('darkens through the first run and settles for the second', () => {
    const toneOf = (id: string) => FLOW.find((s) => s.id === id)!.tone;
    assert.equal(toneOf('opening'), 'calm');
    assert.equal(toneOf('initial-access'), 'watch');
    assert.equal(toneOf('exfiltration'), 'urgent');
    assert.equal(toneOf('ransomware'), 'disrupted');
    assert.equal(toneOf('consequences'), 'reflective');
    for (const scene of FLOW.filter((s) => s.part === 'run2')) {
      assert.equal(scene.tone, 'control', scene.id);
    }
  });
});

describe('what the learner cannot skip', () => {
  const gated = FLOW.filter((s) => s.gated).map((s) => s.id);

  it('gates every scene that asks for an interaction', () => {
    for (const id of [
      'initial-access', // Inspect the sign-in
      'prediction', // Make a prediction
      'exfiltration', // Inspect the transfer
      'ransomware', // Refresh the status board
      'backups', // Begin recovery
    ]) {
      assert.ok(gated.includes(id), `${id} should require its interaction`);
    }
  });

  /*
   * The attacker's route is a reconstruction the narrator walks through, not
   * something to work out, so it plays rather than waiting to be clicked.
   */
  it('makes the narrated route learner-paced', () => {
    assert.ok(gated.includes('exploration'));
  });

  it('gates every decision that feeds the outcome', () => {
    for (const id of ['detection', 'prioritisation', 'staff-response', 'recovery']) {
      assert.ok(gated.includes(id), `${id} decides part of the outcome`);
    }
  });

  it('leaves only passive narrative scenes on their own clock', () => {
    for (const id of ['opening', 'warnings', 'timeline', 'confusion', 'consequences']) {
      assert.ok(!gated.includes(id), `${id} has nothing to complete`);
    }
    for (const id of ['handover', 'outcome']) {
      assert.ok(gated.includes(id), `${id} needs an explicit Continue`);
    }
  });
});

describe('narration', () => {
  it('offers the speeds the module is paced for, slowest first', () => {
    assert.deepEqual([...RATES], [0.75, 1, 1.25, 1.5]);
    assert.ok(RATES.includes(1), 'and 1× is among them, as the default');
  });

  it('has an opening track for every scene that has a recording', () => {
    for (const scene of FLOW) {
      if (UNRECORDED_SETUP_SCENES.includes(scene.id)) continue;
      assert.ok(SCENE_NARRATION[scene.id], `no narration slot for ${scene.id}`);
    }
  });

  /*
   * `two-things-now.mp3` was never delivered. The scene opens silently rather
   * than borrowing the voice of another recording, and the map says nothing
   * about it — a mapping to a file that is not there would only be a console
   * warning and a scene paced by a load failure.
   */
  it('maps nothing for a scene whose recording does not exist', () => {
    for (const id of UNRECORDED_SETUP_SCENES) {
      assert.equal(SCENE_NARRATION[id], undefined, `${id} has no recording to map`);
      assert.equal(narrationFor(id), undefined);
    }
  });

  it('narrates the closing comparison, which is where the module ends', () => {
    assert.equal(SCENE_NARRATION[FINAL_SCENE_ID], 'same-attack-different-outcome.mp3');
  });

  it('maps no track to a scene that does not exist', () => {
    const ids = new Set(FLOW.map((s) => s.id));
    for (const id of [...Object.keys(SCENE_NARRATION), ...Object.keys(RESOLUTION_NARRATION)]) {
      assert.ok(ids.has(id), `${id} is not a scene`);
    }
  });

  it('gives every scene its own file', () => {
    const files = [...Object.values(SCENE_NARRATION), ...Object.values(RESOLUTION_NARRATION)];
    assert.equal(new Set(files).size, files.length);
    for (const file of files) assert.match(file, /^[a-z0-9-]+\.mp3$/);
  });

  it('asks for nothing while the recordings do not exist', () => {
    if (NARRATION_READY) return;
    for (const scene of FLOW) assert.equal(narrationFor(scene.id), undefined);
  });

  it('resolves to a local asset path once the recordings are in', () => {
    if (!NARRATION_READY) return;
    for (const scene of FLOW) {
      for (const track of [narrationFor(scene.id), resolutionNarrationFor(scene.id)]) {
        if (!track) continue;
        assert.match(track, /^\/assets\/module2\/narration\/[a-z0-9-]+\.mp3$/);
      }
    }
  });

  /* The map is only worth anything if every file in it is actually there. */
  it('maps nothing the folder does not contain', () => {
    if (!NARRATION_READY) return;
    const folder = new URL('../public/assets/module2/narration/', import.meta.url);
    const present = new Set(readdirSync(folder).filter((name) => name.endsWith('.mp3')));

    for (const file of [...Object.values(SCENE_NARRATION), ...Object.values(RESOLUTION_NARRATION)]) {
      assert.ok(present.has(file), `${file} is mapped but not in the narration folder`);
    }
  });

  /*
   * The good-practice recordings replaced a per-answer design. Nothing should
   * reintroduce it: one track per decision, whatever the learner chose.
   */
  it('keeps no per-answer recordings anywhere in the map', () => {
    const files = [...Object.values(SCENE_NARRATION), ...Object.values(RESOLUTION_NARRATION)];
    for (const file of files) {
      assert.doesNotMatch(
        file,
        /-(strong|risky|tradeoff|matched|disable|investigate|monitor|wait|managers)\.mp3$/,
        `${file} looks like a branch-specific recording`,
      );
    }
  });

  it('plays one good-practice recording after each decision', () => {
    assert.deepEqual(RESOLUTION_NARRATION, {
      detection: 'the-alert-good-practice.mp3',
      prioritisation: 'two-things-now-good-practice.mp3',
      'staff-response': 'telling-everyone-good-practice.mp3',
      recovery: 'recovery-complete.mp3',
    });
  });
});

describe('how the module paces itself', () => {
  const stageFor = (id: string) => FLOW.find((scene) => scene.id === id)!;
  const paced = (id: string, gateOpen: boolean) => resolveScenePacing(stageFor(id), gateOpen);

  /** Every scene the learner watches rather than acts on. */
  const narrativeScenes = FLOW.filter((scene) => !scene.gated && scene.id !== FINAL_SCENE_ID);
  const gatedScenes = FLOW.filter((scene) => scene.gated);
  const decisionScenes = ['detection', 'prioritisation', 'staff-response', 'recovery'];

  it('leaves a narrated scene when its recording finishes', () => {
    for (const scene of narrativeScenes) {
      const pacing = resolveScenePacing(scene, true);
      assert.equal(pacing.waitsForLearner, false, `${scene.id} should play itself`);
      assert.notEqual(pacing.durationMs, null, `${scene.id} should carry a clock`);
      assert.ok(pacing.narrationAudio, `${scene.id} has nothing to say`);
      assert.equal(pacing.postNarrationDelayMs, POST_NARRATION_DELAY);
    }
  });

  it('never leaves a scene that is waiting for the learner', () => {
    for (const scene of gatedScenes) {
      const pacing = resolveScenePacing(scene, false);
      assert.equal(pacing.durationMs, null, `${scene.id} would walk past its interaction`);
      assert.equal(pacing.waitsForLearner, true, scene.id);
    }
  });

  it('still narrates the set-up of a scene it is waiting on', () => {
    for (const scene of gatedScenes) {
      if (UNRECORDED_SETUP_SCENES.includes(scene.id)) continue;
      assert.equal(resolveScenePacing(scene, false).narrationAudio, narrationFor(scene.id), scene.id);
    }
  });

  it('holds a decision on screen until it is committed, not until the alert stops', () => {
    const waiting = paced('detection', false);
    assert.equal(waiting.durationMs, null);
    assert.match(waiting.narrationAudio ?? '', /the-alert\.mp3$/);
  });

  it('plays good practice once a decision is committed, then waits for Continue', () => {
    for (const id of decisionScenes) {
      const pacing = paced(id, true);
      assert.equal(pacing.segment, 'resolved', id);
      assert.equal(pacing.narrationAudio, resolutionNarrationFor(id), id);
      assert.equal(pacing.waitsForLearner, true, id);
      assert.equal(pacing.durationMs, null, `${id} must not auto-advance after feedback`);
    }
  });

  /*
   * The point of the good-practice recordings: the screen carries the strong /
   * reasonable / risky feedback for what the learner actually chose, and the
   * voice explains the response this scenario would reach for — the same one
   * every time. Nothing about the learner's answer reaches this function.
   */
  it('plays the same recording whatever the learner chose', () => {
    for (const choice of DETECTION_CHOICES) {
      assert.match(paced('detection', true).narrationAudio ?? '', /the-alert-good-practice\.mp3$/, choice.id);
    }
    for (const choice of STAFF_CHOICES) {
      assert.match(
        paced('staff-response', true).narrationAudio ?? '',
        /telling-everyone-good-practice\.mp3$/,
        choice.id,
      );
    }
    for (const action of PRIORITY_ACTIONS) {
      assert.match(
        paced('prioritisation', true).narrationAudio ?? '',
        /two-things-now-good-practice\.mp3$/,
        action.id,
      );
    }
  });

  it('closes the recovery exercise with the recovery recording', () => {
    assert.equal(paced('recovery', false).durationMs, null, 'recovery is the learner’s to work');
    assert.match(paced('recovery', true).narrationAudio ?? '', /recovery-complete\.mp3$/);
  });

  it('keeps the set-up recording on a scene that only had something to reveal', () => {
    for (const id of ['initial-access', 'exploration', 'exfiltration', 'ransomware', 'backups']) {
      const pacing = paced(id, true);
      assert.equal(pacing.segment, 'setup', `${id} has no second recording`);
      assert.equal(pacing.narrationAudio, narrationFor(id), `${id} should not restart or swap`);
      assert.equal(pacing.durationMs, null, `${id} must wait for explicit Continue`);
      assert.equal(pacing.waitsForLearner, true, `${id} must remain on screen`);
    }
  });

  it('keeps prediction audio separate from the Lock In transition', () => {
    const waiting = paced('prediction', false);
    const selected = paced('prediction', true);
    assert.equal(waiting.durationMs, null);
    assert.equal(selected.durationMs, null);
    assert.equal(waiting.narrationAudio, selected.narrationAudio);
    assert.equal(waiting.waitsForLearner, true);
    assert.equal(selected.waitsForLearner, true);
  });

  it('stays on the closing comparison, whatever the recording does', () => {
    const pacing = resolveScenePacing(stageFor(FINAL_SCENE_ID), true);
    assert.equal(pacing.durationMs, null, 'the module must not return to the library on its own');
    assert.equal(pacing.waitsForLearner, true);
    assert.match(pacing.narrationAudio ?? '', /same-attack-different-outcome\.mp3$/);
  });

  it('gives a muted learner a clock on every scene that plays itself', () => {
    for (const scene of FLOW) {
      for (const gateOpen of [false, true]) {
        const pacing = resolveScenePacing(scene, gateOpen);
        if (pacing.waitsForLearner) continue;
        assert.ok(
          (pacing.durationMs ?? 0) >= 5000,
          `${scene.id} would leave a muted learner behind`,
        );
      }
    }
  });

  it('never lets a short recording whip a scene away', () => {
    for (const scene of FLOW) {
      for (const gateOpen of [false, true]) {
        const pacing = resolveScenePacing(scene, gateOpen);
        if (pacing.waitsForLearner) continue;
        assert.ok(pacing.minVisibleMs >= 4500, `${scene.id} has no floor under it`);
      }
    }
  });

  it('breathes for a moment after a recording, rather than cutting', () => {
    assert.ok(POST_NARRATION_DELAY >= 700 && POST_NARRATION_DELAY <= 1200);
  });

  it('opens the unrecorded scene silently rather than waiting on nothing', () => {
    const waiting = paced('prioritisation', false);
    assert.equal(waiting.narrationAudio, undefined, 'no recording exists for this one');
    assert.equal(waiting.durationMs, null, 'and it still waits for the two priorities');
    assert.ok(paced('prioritisation', true).narrationAudio, 'good practice still plays after it');
  });
});

describe('the scenes that follow the narrator', () => {
  const cued = Object.entries(SCENE_CUES);

  /** What each cued scene reveals, so a schedule cannot drift from its screen. */
  const REVEALED: Record<string, number> = {
    warnings: RUN1_WARNINGS.length,
    confusion: RUN1_CONFUSION.length + 1, // the five questions, then what was missing
    timeline: RUN1_TIMELINE.length + 1, // the five steps, then the conclusion
    consequences: RUN1_CONSEQUENCES.length + 1, // the five entries, then the note
    compromise: 3 + 1, // three beats, then the teaching note
  };

  it('cues only scenes whose narration describes what is on screen', () => {
    assert.deepEqual(Object.keys(SCENE_CUES).sort(), [
      'compromise',
      'confusion',
      'consequences',
      'timeline',
      'warnings',
    ]);
  });

  it('keeps exploration out of the cue-table system', () => {
    const gated = new Set(FLOW.filter((s) => s.gated).map((s) => s.id));
    assert.ok(gated.has('exploration'));
    assert.equal(SCENE_CUES.exploration, undefined);
    for (const [id] of cued) {
      assert.ok(!gated.has(id), `${id} should remain a passive narrated reveal`);
    }
  });

  it('names a real scene and its real recording', () => {
    const scenes = new Set(FLOW.map((s) => s.id));
    for (const [id, scene] of cued) {
      assert.ok(scenes.has(id), `${id} is not a scene`);
      assert.equal(SCENE_NARRATION[id], scene.track, `${id} is cued against another scene's track`);
    }
  });

  it('gives one cue to every thing the scene reveals', () => {
    for (const [id, scene] of cued) {
      assert.equal(scene.at.length, REVEALED[id], `${id} has the wrong number of cues`);
      assert.equal(scene.phrases.length, scene.at.length, `${id} does not say what is said at each`);
    }
  });

  it('runs forwards, and finishes inside the recording', () => {
    for (const [id, scene] of cued) {
      for (let i = 1; i < scene.at.length; i++) {
        assert.ok(scene.at[i] > scene.at[i - 1], `${id} cue ${i} does not move forwards`);
      }
      assert.ok(scene.at[0] >= 0, `${id} starts before the recording does`);
      assert.ok(
        scene.at[scene.at.length - 1] < scene.durationSec,
        `${id} cues something after the voice has stopped`,
      );
    }
  });

  /*
   * The cues belong to these exact recordings. Replace one and its timings are
   * fiction — so the length on record is checked against the file itself, read
   * from the MP3's own frames rather than guessed from its size.
   */
  it('was measured against the recordings that are actually in the folder', () => {
    for (const [id, scene] of cued) {
      const seconds = mp3Duration(
        new URL(`../public/assets/module2/narration/${scene.track}`, import.meta.url),
      );
      assert.ok(
        Math.abs(seconds - scene.durationSec) < 0.25,
        `${scene.track} is ${seconds.toFixed(2)}s, but ${id} was cued against ${scene.durationSec}s`,
      );
    }
  });

  it('counts the cues that have passed, and none that have not', () => {
    const at = [0, 3.5, 4.65, 5.85];
    assert.equal(cueCountAt(at, 0), 1, 'a cue at zero has already happened');
    assert.equal(cueCountAt(at, 3.49), 1);
    assert.equal(cueCountAt(at, 3.5), 2, 'and lands exactly on its own moment');
    assert.equal(cueCountAt(at, 5), 3);
    assert.equal(cueCountAt(at, 99), 4, 'never more than there are');
    assert.equal(cueCountAt([], 99), 0);
  });

  it('keeps a muted scene inside its own reading time', () => {
    for (const [id, scene] of cued) {
      const pacing = resolveScenePacing(FLOW.find((s) => s.id === id)!, true);
      let silent = 0;
      let previous = 0;
      for (const cue of scene.at) {
        silent += Math.min((cue - previous) * 1000, SILENT_MAX_GAP_MS);
        previous = cue;
      }
      assert.ok(
        (pacing.durationMs ?? 0) > silent,
        `${id} would leave before its last reveal with narration off`,
      );
    }
  });

  it('does not start audio or a silent timer when narration is off', () => {
    const waiting = resolveScenePacing(FLOW.find((s) => s.id === 'exploration')!, false, false);
    const complete = resolveScenePacing(FLOW.find((s) => s.id === 'exploration')!, true, false);
    assert.equal(waiting.narrationAudio, undefined);
    assert.equal(waiting.durationMs, null);
    assert.equal(complete.narrationAudio, undefined);
    assert.equal(complete.durationMs, null);
    assert.equal(complete.waitsForLearner, true);
  });
});

describe('the scene illustrations', () => {
  it('carries a picture only where one would carry the story', () => {
    assert.deepEqual(Object.keys(SCENE_IMAGES).sort(), [
      'backups',
      'brief',
      'compromise',
      'confusion',
      'containment',
      'exploration',
      'opening',
      'outcome',
      'ransomware',
      'warnings',
    ]);
  });

  it('points every frame at a real scene, with a brief and a shape', () => {
    const ids = new Set(FLOW.map((s) => s.id));
    for (const [id, slot] of Object.entries(SCENE_IMAGES)) {
      assert.ok(ids.has(id), `${id} is not a scene`);
      assert.ok(slot.label.length > 0, `${id} needs a brief`);
      assert.ok(slot.width > 0 && slot.height > 0, `${id} needs a shape to hold open`);
    }
  });

  it('leaves the evidence, alert and timeline screens to the interface', () => {
    for (const id of ['initial-access', 'exfiltration', 'prediction', 'timeline']) {
      assert.equal(SCENE_IMAGES[id], undefined, `${id} should stay interface-driven`);
    }
  });

  it('keeps every decision screen focused on the decision', () => {
    for (const id of ['detection', 'prioritisation', 'staff-response', 'recovery']) {
      assert.equal(SCENE_IMAGES[id], undefined, `${id} asks for a decision, not a picture`);
    }
  });

  /*
   * The figure takes its shape from these numbers and draws the file with
   * `object-fit: contain`. If they disagree with the asset the picture
   * letterboxes inside its own frame, so the two are checked against each other
   * rather than trusted.
   */
  it('describes each supplied picture at its true size, and says what it shows', () => {
    for (const [id, slot] of Object.entries(SCENE_IMAGES)) {
      const media = slot.media;
      if (!media) continue;
      assert.match(media.src, /^\/assets\/module2\/[a-z0-9-]+\.png$/, id);
      assert.equal(media.width, slot.width, `${id}: frame and artwork disagree on width`);
      assert.equal(media.height, slot.height, `${id}: frame and artwork disagree on height`);
      assert.ok(media.alt.length > 40, `${id} needs alt text that describes the picture`);
    }
  });

  it('loads only the first picture in the module eagerly', () => {
    const eager = Object.entries(SCENE_IMAGES).filter(([, slot]) => slot.media?.eager);
    assert.deepEqual(
      eager.map(([id]) => id),
      ['opening'],
    );
  });
});

describe('how a decision is judged', () => {
  const everyFeedback: [string, DecisionFeedback][] = [
    ...Object.entries(DETECTION_FEEDBACK),
    ...Object.entries(STAFF_FEEDBACK),
  ];

  it('never says correct or incorrect', () => {
    const all = [
      ...everyFeedback.flatMap(([, f]) => [f.headline, f.detail, f.tradeoff, ...f.gained]),
      ...Object.values(PRIORITY_FEEDBACK).flatMap((f) => [f.value, f.immediate, f.delayed]),
      ...Object.values(QUALITY_LABEL),
    ];
    for (const line of all) {
      assert.doesNotMatch(line, /correct|incorrect|wrong answer|well done|score|points/i);
    }
  });

  it('judges every option on one of the three categories', () => {
    for (const [id, feedback] of everyFeedback) {
      assert.ok(
        ['strong', 'reasonable', 'risky'].includes(feedback.quality),
        `${id} has no category`,
      );
    }
  });

  it('gives every option something gained and something it cost', () => {
    for (const [id, feedback] of everyFeedback) {
      assert.ok(feedback.gained.length > 0, `${id} gained nothing`);
      assert.ok(feedback.tradeoff.length > 0, `${id} cost nothing`);
      assert.ok(feedback.detail.length > 0, `${id} does not say why`);
    }
  });

  it('covers every option the learner can actually pick', () => {
    for (const choice of DETECTION_CHOICES) assert.ok(DETECTION_FEEDBACK[choice.id], choice.id);
    for (const choice of STAFF_CHOICES) assert.ok(STAFF_FEEDBACK[choice.id], choice.id);
    for (const action of PRIORITY_ACTIONS) assert.ok(PRIORITY_FEEDBACK[action.id], action.id);
  });

  it('rates the fastest containment strongest and the slowest riskiest', () => {
    assert.equal(DETECTION_FEEDBACK.disable.quality, 'strong');
    assert.equal(DETECTION_FEEDBACK.investigate.quality, 'reasonable');
    assert.equal(DETECTION_FEEDBACK.monitor.quality, 'risky');
  });

  it('tells the learner what each delayed priority cost, where it cost anything', () => {
    for (const action of PRIORITY_ACTIONS) {
      const feedback = PRIORITY_FEEDBACK[action.id];
      assert.ok(feedback.delayed.length > 0, `${action.id} says nothing about waiting`);
      if (action.id === 'shutdown') {
        assert.equal(feedback.delayedCost, false, 'not shutting everything down costs nothing');
      }
    }
  });
});

describe('what the learner is told the stronger response would have been', () => {
  const everyGuidance: [string, GoodPractice][] = [
    ['detection', DETECTION_GOOD_PRACTICE],
    ['priorities', PRIORITY_GOOD_PRACTICE],
    ['staff', STAFF_GOOD_PRACTICE],
  ];

  it('covers all three of the decisions that can come out weaker', () => {
    for (const [id, guidance] of everyGuidance) {
      assert.equal(guidance.heading, GOOD_PRACTICE_HEADING, id);
      assert.ok(guidance.action.length > 0, `${id} names no action`);
      assert.ok(guidance.why.length > 0, `${id} gives no reason`);
      assert.ok(guidance.points.length > 0, `${id} supports the reason with nothing`);
    }
  });

  it('stays compact enough to scan', () => {
    for (const [id, guidance] of everyGuidance) {
      assert.ok(guidance.points.length <= 4, `${id} has turned into an essay`);
      for (const point of guidance.points) {
        assert.ok(point.length <= 140, `${id} has a point that is too long to scan`);
      }
    }
  });

  it('never claims one universal answer, and never calls the learner wrong', () => {
    const all = [
      ...everyGuidance.flatMap(([, g]) => [g.heading, g.action, g.why, ...g.points]),
      GOOD_PRACTICE_PATH_NOTE,
      RECOVERY_CONTEXT_NOTE,
      RECOVERY_MECHANIC,
      ...Object.values(reviewPriorities(['evidence', 'staff'])).map(String),
      ...Object.values(reviewPriorities(['shutdown', 'staff'])).map(String),
    ];
    for (const line of all) {
      assert.doesNotMatch(
        line,
        /industry standard|you failed|wrong|always|never acceptable|must always/i,
        line,
      );
    }
  });

  it('recommends containing access first, in the words the alert uses', () => {
    assert.match(DETECTION_GOOD_PRACTICE.action, /disable/i);
    assert.match(DETECTION_GOOD_PRACTICE.action, /escalate/i);
  });

  it('recommends the one agreed channel for telling people', () => {
    assert.match(STAFF_GOOD_PRACTICE.action, /channel/i);
  });
});

describe('changing your mind before committing', () => {
  it('replaces the choice where only one may be held', () => {
    assert.deepEqual(chooseOption([], 'disable', 1), ['disable']);
    assert.deepEqual(chooseOption(['disable'], 'investigate', 1), ['investigate']);
    assert.deepEqual(chooseOption(['investigate'], 'monitor', 1), ['monitor']);
  });

  it('clears a choice that is pressed again', () => {
    assert.deepEqual(chooseOption(['disable'], 'disable', 1), []);
    assert.deepEqual(chooseOption(['isolate', 'backups'], 'isolate', 2), ['backups']);
  });

  it('collects up to the capacity, in the order they were chosen', () => {
    assert.deepEqual(chooseOption([], 'isolate', 2), ['isolate']);
    assert.deepEqual(chooseOption(['isolate'], 'backups', 2), ['isolate', 'backups']);
  });

  it('swaps out the oldest at capacity rather than refusing the press', () => {
    const full = ['isolate', 'backups'];
    assert.deepEqual(chooseOption(full, 'credentials', 2), ['backups', 'credentials']);
    /* And the swap is repeatable, so the learner is never stuck with a pair. */
    assert.deepEqual(chooseOption(['backups', 'credentials'], 'evidence', 2), [
      'credentials',
      'evidence',
    ]);
  });

  it('never lets a selection grow past what the scene allows', () => {
    let selected: string[] = [];
    for (const id of ['isolate', 'backups', 'credentials', 'evidence', 'staff', 'shutdown']) {
      selected = chooseOption(selected, id, 2);
      assert.ok(selected.length <= 2, `${id} pushed the selection past capacity`);
      assert.equal(new Set(selected).size, selected.length, 'and never duplicates a choice');
    }
  });
});

describe('the two immediate priorities, judged against the preferred pair', () => {
  it('prefers containing active access and stopping the spread', () => {
    assert.deepEqual([...PREFERRED_PRIORITIES].sort(), ['credentials', 'isolate']);
    for (const id of PREFERRED_PRIORITIES) {
      assert.ok(PRIORITY_ACTIONS.some((a) => a.id === id), `${id} is not on the list`);
      assert.equal(PRIORITY_FEEDBACK[id].quality, 'strong');
    }
  });

  it('asks for no further guidance when the learner chose that pair, either way round', () => {
    assert.equal(reviewPriorities(['credentials', 'isolate']).matched, true);
    assert.equal(reviewPriorities(['isolate', 'credentials']).matched, true);
  });

  it('calls another sound pair a trade-off rather than a mistake', () => {
    const review = reviewPriorities(['evidence', 'staff']);
    assert.equal(review.matched, false);
    assert.equal(review.defensible, true);
    assert.match(review.summary, /defensible/i);
  });

  it('is honest when a choice created disruption of its own', () => {
    const review = reviewPriorities(['shutdown', 'staff']);
    assert.equal(review.defensible, false);
    assert.match(review.summary, /disruption/i);
  });

  it('says the delayed actions still matter', () => {
    assert.ok(
      PRIORITY_GOOD_PRACTICE.points.some((p) => /important/i.test(p)),
      'nothing tells the learner the other actions are not optional',
    );
  });
});

describe('the recommended response path on the final screen', () => {
  it('runs detect, contain, isolate, preserve, communicate, recover', () => {
    assert.equal(GOOD_PRACTICE_PATH.length, 6);
    assert.match(GOOD_PRACTICE_PATH[0].label, /detect/i);
    assert.match(GOOD_PRACTICE_PATH[1].label, /contain/i);
    assert.match(GOOD_PRACTICE_PATH[2].label, /isolate/i);
    assert.match(GOOD_PRACTICE_PATH[3].label, /evidence/i);
    assert.match(GOOD_PRACTICE_PATH[4].label, /communicat/i);
    assert.match(GOOD_PRACTICE_PATH[5].label, /restore/i);
  });

  it('gives every step an icon, and never repeats a step', () => {
    const labels = GOOD_PRACTICE_PATH.map((s) => s.label);
    assert.equal(new Set(labels).size, labels.length);
    for (const step of GOOD_PRACTICE_PATH) assert.ok(step.icon.length > 0, step.label);
  });

  it('is offered as principles, not as a prescription', () => {
    assert.match(GOOD_PRACTICE_PATH_NOTE, /depend on the circumstances/i);
  });
});

describe('the opening system board', () => {
  it('explains every system without anything having to be opened', () => {
    for (const system of CORE_SYSTEMS) {
      assert.ok(SYSTEM_PURPOSES[system.id], `${system.id} has no explanation`);
      assert.equal(SYSTEM_PURPOSES[system.id], system.purpose);
    }
  });

  it('keeps each explanation to a single line', () => {
    for (const purpose of Object.values(SYSTEM_PURPOSES)) {
      assert.ok(purpose.length <= 70, `too long to sit inside a card: ${purpose}`);
      assert.match(purpose, /\.$/);
    }
  });
});

describe('the live incident panel', () => {
  it('reports every checkpoint of the managed run', () => {
    for (const at of CHECKPOINTS) {
      const metrics = metricsAt(GOOD_RUN, at);
      assert.ok(metrics.systemsAffected >= 1);
      assert.ok(metrics.systemsTotal === RUN1_FACTS.systemsTotal);
      assert.ok(metrics.dataExposedGb >= 0);
    }
  });

  it('closes the attacker out only once the response decision has landed', () => {
    assert.equal(metricsAt(GOOD_RUN, 'alert').access, 'restricted');
    assert.equal(metricsAt(GOOD_RUN, 'contained').access, 'closed');
  });

  it('has no total time inside while the attacker is still in', () => {
    assert.equal(metricsAt(GOOD_RUN, 'compromise').dwellMinutes, null);
    assert.equal(metricsAt(GOOD_RUN, 'alert').dwellMinutes, null);
    assert.ok((metricsAt(GOOD_RUN, 'contained').dwellMinutes ?? 0) > 0);
  });

  it('shows the response decision changing the figures', () => {
    const fast = metricsAt(decide({ ...GOOD_RUN, detection: 'disable' }), 'contained');
    const slow = metricsAt(decide({ ...GOOD_RUN, detection: 'monitor' }), 'contained');
    assert.ok((fast.dwellMinutes ?? 0) < (slow.dwellMinutes ?? 0));
    assert.ok(fast.dataExposedGb < slow.dataExposedGb);
    assert.ok(fast.systemsAffected < slow.systemsAffected);
  });

  it('shows the containment priorities changing the figures', () => {
    const isolated = metricsAt(decide({ ...GOOD_RUN, priorities: ['isolate', 'backups'] }), 'prioritised');
    const not = metricsAt(decide({ ...GOOD_RUN, priorities: ['evidence', 'staff'] }), 'prioritised');
    assert.ok(isolated.systemsAffected < not.systemsAffected);
    assert.equal(isolated.recovery, 'ready');
    assert.equal(not.recovery, 'protected');
  });

  it('ends up saying exactly what the final outcome says', () => {
    const settled = metricsAt(GOOD_RUN, 'prioritised');
    const outcome = computeOutcome(GOOD_RUN);
    assert.equal(settled.systemsAffected, outcome.systemsAffected);
    assert.equal(settled.dataExposedGb, outcome.dataExposedGb);
    assert.equal(settled.dwellMinutes, outcome.dwellMinutes);
  });

  it('appears on the managed run, and only once the incident has started', () => {
    assert.equal(checkpointFor('brief', initialDecisions), null);
    assert.equal(checkpointFor('opening', initialDecisions), null);
    assert.equal(checkpointFor('compromise', initialDecisions)?.at, 'compromise');
  });

  it('moves the moment a decision is committed, and flags the change once', () => {
    const undecided = checkpointFor('detection', initialDecisions);
    assert.deepEqual(undecided, { at: 'alert', from: null });

    const decided = checkpointFor('detection', decide({ detection: 'disable' }));
    assert.deepEqual(decided, { at: 'contained', from: 'alert' });

    /* The scene after it shows the new figures without repeating the arrows. */
    assert.equal(checkpointFor('containment', GOOD_RUN)?.from, null);
  });
});

describe('the progressive recovery exercise', () => {
  it('opens by asking what has to come back first', () => {
    const prompt = nextRecoveryPrompt([]);
    assert.ok(prompt);
    assert.match(prompt.prompt, /first/i);
  });

  it('offers something to restore, something blocked, and a lesser priority', () => {
    const prompt = nextRecoveryPrompt([])!;
    assert.equal(prompt.options.length, 3);
    assert.equal(prompt.options.filter((o) => o.best).length, 1);
    assert.ok(prompt.options.some((o) => o.state === 'blocked'));
  });

  it('will not let a service come back before what it depends on', () => {
    const prompt = nextRecoveryPrompt([])!;
    for (const option of prompt.options) {
      if (option.id === 'identity') continue;
      assert.equal(option.state, 'blocked', `${option.id} cannot precede identity`);
      assert.ok(option.missing.length > 0, 'and it says what it is waiting for');
    }
  });

  it('makes identity the foundation, because everything else needs it', () => {
    assert.equal(nextRecoveryPrompt([])!.options.find((o) => o.best)?.id, 'identity');
  });

  it('never leaves the learner with nothing they can pick', () => {
    let restored: string[] = [];
    for (let i = 0; i < 10; i++) {
      const prompt = nextRecoveryPrompt(restored);
      if (!prompt) break;
      const available = prompt.options.filter((o) => o.state === 'available');
      assert.ok(available.length > 0, 'at least one option can always be restored');
      restored = [...restored, prompt.options.find((o) => o.best)!.id];
    }
  });

  it('asks a manageable number of questions, not one per service', () => {
    let restored: string[] = [];
    let asked = 0;
    while (nextRecoveryPrompt(restored) && asked < 10) {
      asked += 1;
      restored = [...restored, nextRecoveryPrompt(restored)!.options.find((o) => o.best)!.id];
    }
    assert.equal(asked, 4, 'four decisions, then the rest follows');
  });

  it('finishes with every service back, in a dependency-clean order', () => {
    const { order } = playRecovery();
    assert.equal(order.length, RECOVERY_SERVICES.length);
    assert.deepEqual(reviewRecoveryOrder(order).violations, []);
    assert.equal(reviewRecoveryOrder(order).clean, true);
  });

  it('states the mechanic rather than leaving it to be worked out', () => {
    assert.match(RECOVERY_MECHANIC, /one step at a time/i);
    assert.match(RECOVERY_MECHANIC, /depends on/i);
  });

  it('refuses a blocked service without calling it a failure', () => {
    const response = RECOVERY_RESPONSES.blocked('Finance', ['Shared file storage']);
    assert.equal(response.heading, 'Not yet');
    assert.match(response.detail, /Shared file storage/);
    assert.doesNotMatch(response.detail, /wrong|failed|incorrect/i);
    assert.match(response.detail, /pick something else/i);
  });

  it('welcomes a good next step differently from the first foundation', () => {
    assert.equal(RECOVERY_RESPONSES.best('Identity & access', true).heading, 'Strong foundation');
    assert.equal(RECOVERY_RESPONSES.best('Shared file storage', false).heading, 'Good next step');
  });

  it('draws the whole chain a blocked service sits at the end of', () => {
    assert.deepEqual(
      dependencyChain('finance').map((n) => n.label),
      ['Identity & access', 'Shared file storage', 'Finance'],
    );
    assert.deepEqual(
      dependencyChain('payroll').map((n) => n.id),
      ['identity', 'shared', 'finance', 'payroll'],
    );
    assert.deepEqual(
      dependencyChain('identity').map((n) => n.id),
      ['identity'],
    );
  });

  it('reads back the learner’s own order, and where it differed', () => {
    assert.deepEqual(recoveryOrderNotes(RECOVERY_IDEAL_ORDER), []);
    const notes = recoveryOrderNotes(['identity', 'email', 'shared', 'customers', 'finance', 'payroll']);
    assert.ok(notes.length > 0);
    assert.match(notes[0], /Email came back before/i);
  });

  it('does not claim one universally perfect recovery order', () => {
    assert.match(RECOVERY_CONTEXT_NOTE, /Meadowbank/);
    assert.match(RECOVERY_CONTEXT_NOTE, /another organisation/i);
  });

  it('costs a little time when a service is reached for too early', () => {
    const clean = playRecovery();
    const fumbled = playRecovery('blocked-then-best');
    assert.ok(fumbled.missteps > 0);

    const smooth = computeOutcome(decide({ ...GOOD_RUN, recoveryOrder: clean.order }));
    const slower = computeOutcome(
      decide({ ...GOOD_RUN, recoveryOrder: fumbled.order, recoveryMissteps: fumbled.missteps }),
    );
    assert.ok(slower.disruptionDays > smooth.disruptionDays);
    assert.ok(slower.disruptionDays < RUN1_FACTS.disruptionDays, 'but never as bad as no plan');
  });
});

describe('a fresh module', () => {
  it('starts with nothing decided', () => {
    assert.equal(initialDecisions.prediction, null);
    assert.equal(initialDecisions.detection, null);
    assert.deepEqual(initialDecisions.priorities, []);
    assert.equal(initialDecisions.staffAction, null);
    assert.deepEqual(initialDecisions.recoveryOrder, []);
  });

  it('is not complete until every decision that feeds a measure is made', () => {
    assert.equal(computeOutcome(initialDecisions).complete, false);
    assert.equal(computeOutcome(decide({ detection: 'disable' })).complete, false);
    assert.equal(computeOutcome(GOOD_RUN).complete, true);
  });

  it('resolves to the same outcome for the same decisions, every time', () => {
    assert.deepEqual(computeOutcome(GOOD_RUN), computeOutcome({ ...GOOD_RUN }));
  });

  it('carries nothing over from a previous run', () => {
    const replayed = computeOutcome(initialDecisions);
    assert.deepEqual(replayed, computeOutcome({ ...initialDecisions, prediction: 'encrypt' }));
  });
});

describe('the response decision', () => {
  const dwellOf = (detection: DetectionId) =>
    computeOutcome(decide({ ...GOOD_RUN, detection })).dwellMinutes;

  it('detects at the same moment whichever way the learner goes', () => {
    for (const detection of ['disable', 'investigate', 'monitor'] as DetectionId[]) {
      assert.equal(computeOutcome(decide({ ...GOOD_RUN, detection })).detectedAt, '09:18');
    }
  });

  it('gives the attacker longer the longer the organisation waits', () => {
    assert.ok(dwellOf('disable') < dwellOf('investigate'));
    assert.ok(dwellOf('investigate') < dwellOf('monitor'));
  });

  it('keeps every response well short of the unprepared run', () => {
    for (const detection of ['disable', 'investigate', 'monitor'] as DetectionId[]) {
      assert.ok(dwellOf(detection) < RUN1_FACTS.dwellMinutes);
    }
  });

  it('exposes more data the longer the attacker is left alone', () => {
    const gb = (detection: DetectionId) =>
      computeOutcome(decide({ ...GOOD_RUN, detection })).dataExposedGb;
    assert.ok(gb('disable') < gb('monitor'));
    assert.ok(gb('monitor') < RUN1_FACTS.dataExposedGb);
  });
});

describe('the two immediate priorities', () => {
  const withPriorities = (priorities: string[]) =>
    computeOutcome(decide({ ...GOOD_RUN, priorities }));

  it('reduces the systems affected when devices are isolated', () => {
    assert.ok(
      withPriorities(['isolate', 'backups']).systemsAffected <
        withPriorities(['evidence', 'backups']).systemsAffected,
    );
  });

  it('treats shutting everything down as a real trade-off, not a wrong answer', () => {
    const shutdown = withPriorities(['shutdown', 'backups']);
    const evidence = withPriorities(['evidence', 'backups']);
    assert.ok(shutdown.systemsAffected < evidence.systemsAffected, 'it does contain the spread');
    assert.ok(shutdown.disruptionDays > evidence.disruptionDays, 'and it costs days of operation');
  });

  it('shortens recovery when the backups are confirmed early', () => {
    assert.ok(
      withPriorities(['isolate', 'backups']).disruptionDays <
        withPriorities(['isolate', 'evidence']).disruptionDays,
    );
  });

  it('closes the attacker out sooner when credentials are reset', () => {
    const base = decide({ ...GOOD_RUN, detection: 'monitor', priorities: ['evidence', 'staff'] });
    const reset = decide({ ...GOOD_RUN, detection: 'monitor', priorities: ['credentials', 'staff'] });
    assert.ok(computeOutcome(reset).dwellMinutes < computeOutcome(base).dwellMinutes);
  });

  it('explains what it did rather than scoring it', () => {
    const outcome = withPriorities(['isolate', 'backups']);
    assert.ok(outcome.notes.length >= 3);
    for (const note of outcome.notes) assert.doesNotMatch(note, /correct|incorrect|score|points/i);
  });
});

describe('telling 320 people what is happening', () => {
  it('produces a better-coordinated response than staying quiet', () => {
    const clear = computeOutcome(decide({ ...GOOD_RUN, staffAction: 'alt-channel' }));
    const quiet = computeOutcome(decide({ ...GOOD_RUN, staffAction: 'wait' }));
    assert.notEqual(clear.response, quiet.response);
  });
});

describe('the recovery board', () => {
  it('reports a service brought back before what it depends on', () => {
    const review = reviewRecoveryOrder(['payroll', 'identity', 'shared', 'customers', 'finance', 'email']);
    assert.equal(review.violations.length, 1);
    assert.equal(review.violations[0].id, 'payroll');
    assert.ok(review.violations[0].missing.length > 0);
    assert.equal(review.clean, false);
  });

  it('accepts the documented order as clean', () => {
    const review = reviewRecoveryOrder(RECOVERY_IDEAL_ORDER);
    assert.equal(review.clean, true);
    assert.equal(review.misplacement, 0);
  });

  it('does not judge a partial order it has not been given yet', () => {
    assert.deepEqual(reviewRecoveryOrder([]).violations, []);
    assert.equal(reviewRecoveryOrder([]).clean, false);
  });

  it('costs more disruption the more dependencies the order breaks', () => {
    const clean = computeOutcome(decide({ ...GOOD_RUN, recoveryOrder: RECOVERY_IDEAL_ORDER }));
    const broken = computeOutcome(
      decide({ ...GOOD_RUN, recoveryOrder: ['payroll', 'customers', 'finance', 'email', 'shared', 'identity'] }),
    );
    assert.ok(broken.disruptionDays > clean.disruptionDays);
  });

  it('never returns less than the floor of two days', () => {
    const outcome = computeOutcome(GOOD_RUN);
    assert.ok(outcome.disruptionDays >= 2);
    assert.ok(outcome.criticalDownDays >= 1);
  });
});

describe('the comparison the learner is shown', () => {
  it('is always better than the unprepared run on every measure that matters', () => {
    const worst = computeOutcome(
      decide({
        detection: 'monitor',
        priorities: ['shutdown', 'evidence'],
        staffAction: 'wait',
        recoveryOrder: ['payroll', 'customers', 'finance', 'email', 'shared', 'identity'],
        prediction: null,
      }),
    );
    assert.ok(worst.dwellMinutes < RUN1_FACTS.dwellMinutes);
    assert.ok(worst.dataExposedGb < RUN1_FACTS.dataExposedGb);
    assert.ok(worst.systemsAffected <= RUN1_FACTS.systemsAffected);
    assert.ok(worst.disruptionDays < RUN1_FACTS.disruptionDays);
  });

  it('builds a row for every measure, filled from both runs', () => {
    const rows = comparisonRows(computeOutcome(GOOD_RUN));
    assert.equal(rows.length, 8);
    for (const row of rows) {
      assert.ok(row.measure.length > 0);
      assert.ok(row.run1.length > 0);
      assert.ok(row.run2.length > 0);
    }
  });

  it('changes what it says when the learner decides differently', () => {
    const a = comparisonRows(computeOutcome(decide({ ...GOOD_RUN, detection: 'disable' })));
    const b = comparisonRows(computeOutcome(decide({ ...GOOD_RUN, detection: 'monitor' })));
    assert.notDeepEqual(a, b);
  });
});

describe('how durations read', () => {
  it('says minutes, hours, or both — never "0 hours"', () => {
    assert.equal(formatDuration(27), '27 minutes');
    assert.equal(formatDuration(60), '1 hour');
    assert.equal(formatDuration(120), '2 hours');
    assert.equal(formatDuration(100), '1h 40m');
  });
});
