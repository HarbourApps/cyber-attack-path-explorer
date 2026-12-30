/**
 * Pacing tests.
 *
 * These lock the shape of the experience rather than its contents: which stages
 * play themselves, which ones wait for the learner, how long there is to read,
 * and — most importantly — that none of it can change what the simulation
 * resolves to.
 */

import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { describe, it } from 'node:test';

import { harbourAccountancy as scenario } from '../src/content/scenarios/harbourAccountancy.ts';
import { resolveJourney } from '../src/engine/journey.ts';
import {
  DEFAULT_POST_NARRATION_DELAY,
  manualSteps,
  READING_TIME,
  resolveStepPacing,
} from '../src/engine/pacing.ts';
import type { JourneyStep, Scenario } from '../src/engine/types.ts';

const LAST = scenario.journey.length - 1;
const step = (id: string) => scenario.journey.find((s) => s.id === id)!;
const paceOf = (id: string) => resolveStepPacing(step(id));

/**
 * Every step the learner presses to move the story on, in order. The knowledge
 * check and the completion screen are left out: the check is its own flow, and
 * the completion screen ends the journey rather than continuing it.
 */
const EXPECTED_INTERACTIONS = [
  'baseline-outcome', // Why did this happen?
  'weaknesses', // Start adding layers
  'exercise-intro', // Start building the defences
  'add-filtering', // Add Email Filtering
  'add-awareness', // Add Security Awareness
  'add-mfa', // Enable MFA
  'add-monitoring', // Enable Login Monitoring
  'add-least-privilege', // Limit Sarah's File Access
  'summary', // Check what you learned
];

describe('what the journey plays by itself', () => {
  it('plays the whole baseline attack from one learner action', () => {
    for (const id of ['orig-email', 'orig-click', 'orig-credentials', 'orig-signin', 'orig-files']) {
      assert.equal(paceOf(id).mode, 'auto', id);
    }
  });

  it('plays every replay, adaptation, transition and hypothetical continuation', () => {
    for (const id of [
      'replay-filtering',
      'adapt-to-awareness',
      'replay-awareness',
      'branch-to-mfa',
      'replay-mfa',
      'branch-to-monitoring',
      'access-occurs',
      'replay-monitoring',
      'note-files',
      'replay-least-privilege',
    ]) {
      assert.equal(paceOf(id).mode, 'auto', id);
    }
  });

  it('narrates every stage it plays through the layers, so audio is the clock', () => {
    for (const item of scenario.journey) {
      if (item.phase !== 'layers') continue;
      const pace = resolveStepPacing(item);
      if (pace.mode !== 'auto') continue;
      assert.ok(pace.narrationAudio, `${item.id} plays itself with no narration`);
      assert.equal(pace.postNarrationDelayMs, DEFAULT_POST_NARRATION_DELAY, item.id);
    }
  });

  it('never asks for a press between a layer being added and its replay', () => {
    for (const [i, item] of scenario.journey.entries()) {
      if (item.kind !== 'defence') continue;
      const next = scenario.journey[i + 1];
      assert.equal(resolveStepPacing(next).mode, 'auto', `${next.id} follows ${item.id}`);
    }
  });

  it('reaches the summary without a "continue to summary"', () => {
    const summary = scenario.journey.findIndex((s) => s.kind === 'summary');
    assert.ok(summary > 0);
    assert.equal(resolveStepPacing(scenario.journey[summary - 1]).mode, 'auto');
  });

  it('ends summary → knowledge check → completion', () => {
    assert.deepEqual(
      scenario.journey.slice(-3).map((s) => s.kind),
      ['summary', 'quiz', 'completion'],
    );
  });
});

describe('where the journey waits for the learner', () => {
  it('waits on the breach outcome and on the weaknesses', () => {
    assert.equal(paceOf('baseline-outcome').mode, 'manual');
    assert.equal(paceOf('weaknesses').mode, 'manual');
  });

  it('waits on every layer introduction — a layer is never added on its own', () => {
    for (const item of scenario.journey) {
      if (item.kind !== 'defence') continue;
      assert.equal(resolveStepPacing(item).mode, 'manual', item.id);
    }
  });

  /*
   * Both changes of route are now narrated, and the narration is what carries
   * them: the stage lasts as long as the explanation does. What must not
   * happen is either of them flashing past in a silent run, so the fallback is
   * the longest the journey uses.
   */
  it('holds both changes of route for as long as the explanation takes', () => {
    for (const id of ['branch-to-mfa', 'branch-to-monitoring']) {
      const pace = paceOf(id);
      assert.equal(pace.mode, 'auto', id);
      assert.ok(pace.narrationAudio, id);
      assert.ok(pace.durationMs >= READING_TIME.lesson, `${id} holds ${pace.durationMs}ms silent`);
    }
  });

  it('waits on the exercise instructions rather than starting layer 1 itself', () => {
    const pace = paceOf('exercise-intro');
    assert.equal(pace.mode, 'manual');
    assert.equal(pace.durationMs, 0);
    assert.ok(pace.narrationAudio, 'the instructions are narrated');
    assert.equal(pace.postNarrationDelayMs, 0, 'nothing follows the clip on its own');
  });

  it('never plays past the knowledge check or the final screen', () => {
    assert.equal(paceOf('knowledge-check').mode, 'manual');
    assert.equal(paceOf('completion').mode, 'manual');
  });

  it('asks for ten actions in all, and never for permission to continue', () => {
    const pressed = manualSteps(scenario.journey).filter(
      (s) => s.kind !== 'quiz' && s.kind !== 'completion',
    );
    assert.deepEqual(
      pressed.map((s) => s.id),
      EXPECTED_INTERACTIONS,
    );

    // Plus "Start Scenario" on the intro, which is not a journey step.
    const total = pressed.length + 1;
    assert.ok(total >= 8 && total <= 12, `${total} interactions is outside the target range`);
  });
});

describe('reading time', () => {
  it('never advances on an animation-length timer', () => {
    for (const item of scenario.journey) {
      const pace = resolveStepPacing(item);
      if (pace.mode !== 'auto') continue;
      assert.ok(pace.durationMs >= 2000, `${item.id} is only ${pace.durationMs}ms`);
      assert.ok(pace.durationMs <= 6000, `${item.id} holds for ${pace.durationMs}ms`);
    }
  });

  it('gives a stage carrying a caveat time for the caveat to be read', () => {
    for (const item of scenario.journey) {
      if (item.kind !== 'attack') continue;
      const pace = resolveStepPacing(item);
      if (pace.mode !== 'auto') continue;
      if (!item.caveat && !item.interactions.some((i) => i.caveat)) continue;
      assert.ok(
        pace.durationMs >= READING_TIME.lesson,
        `${item.id} only holds for ${pace.durationMs}ms`,
      );
    }
  });

  it('states its own pace for every stage that plays itself', () => {
    for (const item of scenario.journey) {
      if (resolveStepPacing(item).mode !== 'auto') continue;
      assert.ok(item.pacing?.autoplayDuration, `${item.id} falls back to a default duration`);
    }
  });

  it('keeps fallback timing separate from the post-narration hold', () => {
    const base: JourneyStep = { ...step('orig-email'), pacing: { autoplayDuration: 3000 } };
    const withHold: JourneyStep = {
      ...step('orig-email'),
      pacing: {
        autoplayDuration: 3000,
        narrationAudio: '/assets/Audio/example.mp3',
        pauseAfterNarration: 800,
      },
    };
    assert.equal(resolveStepPacing(base).durationMs, 3000);
    assert.equal(resolveStepPacing(withHold).durationMs, 3000);
    assert.equal(resolveStepPacing(withHold).postNarrationDelayMs, 800);
  });
});

describe('narration metadata', () => {
  /** The opening sequence, unchanged by the layers pass. */
  const opening = new Map([
    ['orig-email', '/assets/Audio/A convincing email arrives.mp3'],
    ['orig-click', '/assets/Audio/Sarah follows the link.mp3'],
    ['orig-credentials', '/assets/Audio/Credentials entered.mp3'],
    ['orig-signin', '/assets/Audio/Attacker signs in.mp3'],
    ['orig-files', '/assets/Audio/Client files accessed.mp3'],
    ['baseline-outcome', '/assets/Audio/Data exposed.mp3'],
    ['weaknesses', '/assets/Audio/Why did this happen.mp3'],
  ]);

  /**
   * The layers, the summary and the knowledge check. The filenames are quoted
   * exactly as they were supplied — three of them carry a typo or a stray
   * space, and renaming the files rather than matching them is how a clip goes
   * missing in a build.
   */
  const secondHalf = new Map([
    ['exercise-intro', '/assets/Audio/exercise explanation.mp3'],
    ['add-filtering', '/assets/Audio/intro_layer.mp3'],
    ['replay-filtering', '/assets/Audio/intro_layer_result.mp3'],
    ['adapt-to-awareness', '/assets/Audio/attacker_adapts.mp3'],
    ['add-awareness', '/assets/Audio/second_layer_intro.mp3'],
    ['replay-awareness', '/assets/Audio/second_layer_result.mp3'],
    ['branch-to-mfa', '/assets/Audio/another_route_transition_mfa.mp3'],
    ['add-mfa', '/assets/Audio/third_layer_intro.mp3'],
    ['replay-mfa', '/assets/Audio/third_layer_result.mp3'],
    ['branch-to-monitoring', '/assets/Audio/defence_indept_transition.mp3'],
    ['access-occurs', '/assets/Audio/hypothetcial _continuation.mp3'],
    ['add-monitoring', '/assets/Audio/fourth_layer_intro.mp3'],
    ['replay-monitoring', '/assets/Audio/fourth_layer_result.mp3'],
    ['note-files', '/assets/Audio/final_target_transition.mp3'],
    ['add-least-privilege', '/assets/Audio/fifth_layer_intro.mp3'],
    ['replay-least-privilege', '/assets/Audio/fifth_layer_results.mp3'],
    ['summary', '/assets/Audio/scenario_summary.mp3'],
    ['knowledge-check', '/assets/Audio/quiz_intro.mp3'],
  ]);

  it('maps every supplied clip to its screen, in scenario content', () => {
    assert.equal(
      scenario.introductionPacing?.narrationAudio,
      '/assets/Audio/Scenario introduction.mp3',
    );
    for (const [id, path] of [...opening, ...secondHalf]) {
      assert.equal(step(id).pacing?.narrationAudio, path, id);
    }
  });

  it('plays each clip on exactly one screen', () => {
    const used = scenario.journey
      .map((item) => item.pacing?.narrationAudio)
      .filter((path): path is string => Boolean(path));
    assert.equal(new Set(used).size, used.length, 'a clip is mapped to two screens');
  });

  it('leaves the individual challenges silent', () => {
    for (const challenge of scenario.knowledgeCheck) {
      assert.equal(challenge.narration?.audio, undefined, challenge.id);
    }
  });

  it('points every narration path at an existing public asset', () => {
    const paths = [
      scenario.introductionPacing?.narrationAudio,
      ...opening.values(),
      ...secondHalf.values(),
    ].filter((path): path is string => Boolean(path));

    for (const path of paths) {
      assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), path);
    }
  });

  it('narrates the summary and the check without playing them onwards', () => {
    for (const id of ['summary', 'knowledge-check']) {
      const pace = paceOf(id);
      assert.equal(pace.mode, 'manual', id);
      assert.ok(pace.narrationAudio, id);
      assert.equal(pace.postNarrationDelayMs, 0, id);
    }
  });

  it('never activates a layer from a clip ending', () => {
    for (const item of scenario.journey) {
      if (item.kind !== 'defence') continue;
      const pace = resolveStepPacing(item);
      assert.ok(pace.narrationAudio, `${item.id} should be narrated`);
      assert.equal(pace.mode, 'manual', item.id);
      assert.equal(pace.durationMs, 0, `${item.id} must not run a clock`);
    }
  });

  it('uses the shared natural pause on narrated automatic stages', () => {
    for (const id of ['orig-email', 'orig-click', 'orig-credentials', 'orig-signin', 'orig-files']) {
      const pace = paceOf(id);
      assert.equal(pace.mode, 'auto', id);
      assert.equal(pace.postNarrationDelayMs, DEFAULT_POST_NARRATION_DELAY, id);
    }
  });

  it('plays outcome narration without allowing it to advance the journey', () => {
    for (const id of ['baseline-outcome', 'weaknesses']) {
      const pace = paceOf(id);
      assert.equal(pace.mode, 'manual', id);
      assert.ok(pace.narrationAudio, id);
      assert.equal(pace.postNarrationDelayMs, 0, id);
    }
  });
});

describe('pacing is inert', () => {
  it('cannot change what the simulation resolves to', () => {
    const stripped: Scenario = {
      ...scenario,
      journey: scenario.journey.map((item) => {
        const { pacing: _pacing, ...rest } = item;
        return rest as JourneyStep;
      }),
    };

    for (let i = 0; i <= LAST; i++) {
      const withPacing = resolveJourney(scenario, i);
      const without = resolveJourney(stripped, i);
      assert.deepEqual(withPacing.nodeStates, without.nodeStates, `states at ${i}`);
      assert.deepEqual(withPacing.nodeLabels, without.nodeLabels, `labels at ${i}`);
      assert.equal(withPacing.resolved.outcome, without.resolved.outcome, `outcome at ${i}`);
      assert.deepEqual(
        withPacing.activeLayers.map((c) => c.id),
        without.activeLayers.map((c) => c.id),
        `layers at ${i}`,
      );
    }
  });

  it('resolves the same way every time it is asked', () => {
    for (const item of scenario.journey) {
      assert.deepEqual(resolveStepPacing(item), resolveStepPacing(item), item.id);
    }
  });

  it('never plays past a stage that says it needs the learner', () => {
    const forced: JourneyStep = {
      ...step('orig-email'),
      pacing: { progression: 'auto', requiresInteraction: true },
    };
    assert.equal(resolveStepPacing(forced).mode, 'manual');
  });
});
