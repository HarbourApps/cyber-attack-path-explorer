/**
 * The pacing rules, tested without a browser.
 *
 * `stageClock` is the part of playback that decides when a stage is over, and
 * it takes its timers and its clock as arguments — so the whole of the
 * behaviour the learner feels can be checked here at virtual speed: narration
 * driving progression, a scene that waits for an interaction, the minimum time
 * a scene stays up, pause, speed, and the promise that a stage the learner has
 * left can never advance the one they are on.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createStageClock, type StageTiming } from '../src/components/ui/stageClock.ts';

/** A virtual clock: time only moves when a test says so. */
function harness() {
  let now = 0;
  let nextId = 0;
  let completions = 0;
  const timers = new Map<number, { at: number; run: () => void }>();

  const clock = createStageClock({
    now: () => now,
    setTimer: (run, ms) => {
      const id = ++nextId;
      timers.set(id, { at: now + ms, run });
      return id;
    },
    clearTimer: (id) => timers.delete(id),
    onComplete: () => {
      completions += 1;
    },
  });

  /** Runs time forward, firing anything that falls due on the way. */
  const advance = (ms: number) => {
    const target = now + ms;
    for (let guard = 0; guard < 100; guard++) {
      const due = [...timers.entries()]
        .filter(([, timer]) => timer.at <= target)
        .sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;
      timers.delete(due[0]);
      now = due[1].at;
      due[1].run();
    }
    now = target;
  };

  return { clock, advance, completed: () => completions, at: () => now };
}

/** A narrative scene: narration carries it, and it leaves when the track does. */
const NARRATED: StageTiming = {
  durationMs: 8000,
  minVisibleMs: 5500,
  postNarrationDelayMs: 900,
  narrated: true,
};

/** A scene that waits for the learner: narration plays and moves nothing. */
const WAITING: StageTiming = { ...NARRATED, durationMs: null, minVisibleMs: 0 };

/** The same scene once its interaction is done. */
const RESOLVED: StageTiming = { ...NARRATED, durationMs: 6000, minVisibleMs: 6000 };

describe('a narrated scene that plays itself', () => {
  it('waits for the recording rather than a guess at its length', () => {
    const { clock, advance, completed } = harness();
    clock.begin(NARRATED);

    /* Well past the reading time the muted learner would have had. */
    advance(30_000);
    assert.equal(completed(), 0, 'the recording is still playing');

    clock.narrationEnded();
    advance(899);
    assert.equal(completed(), 0, 'the natural pause has not finished');
    advance(1);
    assert.equal(completed(), 1);
  });

  it('holds a short recording on screen for the scene’s minimum time', () => {
    const { clock, advance, completed, at } = harness();
    clock.begin(NARRATED);

    advance(1200);
    clock.narrationEnded();
    advance(900);
    assert.equal(completed(), 0, 'the picture has barely been up');

    advance(5500 - at());
    assert.equal(completed(), 1);
    assert.equal(at(), 5500, 'and it leaves the moment the floor is reached');
  });

  it('reports a scene complete once, whatever else happens', () => {
    const { clock, advance, completed } = harness();
    clock.begin(NARRATED);
    clock.narrationEnded();
    advance(30_000);
    clock.narrationEnded();
    advance(30_000);
    assert.equal(completed(), 1);
  });
});

describe('a scene that asks the learner for something', () => {
  it('does not leave when its narration ends', () => {
    const { clock, advance, completed } = harness();
    clock.begin(WAITING);

    clock.narrationEnded();
    advance(120_000);
    assert.equal(completed(), 0, 'the scene waits, however long the learner takes');
  });

  it('leaves only once the interaction is reported complete', () => {
    const { clock, advance, completed, at } = harness();
    clock.begin(WAITING);
    clock.narrationEnded();
    advance(20_000);

    /* The learner inspects the evidence: the scene becomes automatic here. */
    clock.update(RESOLVED);
    advance(5999);
    assert.equal(completed(), 0);
    advance(1);
    assert.equal(completed(), 1);
    assert.equal(at(), 26_000, 'the review time runs from the interaction, not the scene');
  });

  it('lets a recording still playing over the interaction have the last word', () => {
    const { clock, advance, completed } = harness();
    clock.begin(WAITING);

    /* Committed early: the set-up track is still going. */
    advance(2000);
    clock.update(RESOLVED);
    advance(6000);
    assert.equal(completed(), 0, 'the floor has passed but the voice has not');

    clock.narrationEnded();
    advance(900);
    assert.equal(completed(), 1);
  });

  it('never completes a scene it was not told the learner had finished', () => {
    const { clock, advance, completed } = harness();
    clock.begin(WAITING);
    clock.narrationSkipped();
    advance(120_000);
    assert.equal(completed(), 0);
  });
});

describe('narration turned off, missing or blocked', () => {
  it('falls back to the scene’s own reading time', () => {
    const { clock, advance, completed, at } = harness();
    clock.begin({ ...NARRATED, narrated: false });

    advance(7999);
    assert.equal(completed(), 0);
    advance(1);
    assert.equal(completed(), 1);
    assert.equal(at(), 8000);
  });

  it('takes the fallback up mid-scene when a file cannot be loaded', () => {
    const { clock, advance, completed, at } = harness();
    clock.begin(NARRATED);

    advance(300);
    clock.narrationSkipped();
    advance(8000);
    assert.equal(completed(), 1);
    assert.equal(at(), 8300, 'the reading time starts when the recording gives up');
  });

  it('leaves a waiting scene waiting, muted or not', () => {
    const { clock, advance, completed } = harness();
    clock.begin({ ...WAITING, narrated: false });
    advance(120_000);
    assert.equal(completed(), 0);
  });
});

describe('the learner taking control', () => {
  it('stops the countdown on pause and resumes where it stopped', () => {
    const { clock, advance, completed } = harness();
    clock.begin({ ...NARRATED, narrated: false });

    advance(3000);
    clock.setSuspended(true);
    advance(60_000);
    assert.equal(completed(), 0, 'a paused scene does not advance underneath the learner');

    clock.setSuspended(false);
    advance(4999);
    assert.equal(completed(), 0);
    advance(1);
    assert.equal(completed(), 1, 'and the remaining 5s of content is exactly what was left');
  });

  it('reaches the next scene sooner at a faster speed', () => {
    const { clock, advance, completed, at } = harness();
    clock.begin({ ...NARRATED, narrated: false });

    clock.setRate(2);
    advance(3999);
    assert.equal(completed(), 0);
    advance(1);
    assert.equal(completed(), 1);
    assert.equal(at(), 4000, 'eight seconds of content at double speed');
  });

  it('keeps the pause after a recording at its own length, whatever the speed', () => {
    const { clock, advance, completed } = harness();
    clock.begin(NARRATED);
    advance(6000);
    clock.setRate(1.5);
    clock.narrationEnded();

    advance(899);
    assert.equal(completed(), 0);
    advance(1);
    assert.equal(completed(), 1);
  });
});

describe('leaving a scene early', () => {
  it('drops a pending advance when the next scene begins', () => {
    const { clock, advance, completed } = harness();
    clock.begin(NARRATED);
    clock.narrationEnded();

    /* Next, pressed inside the pause after the recording. */
    advance(400);
    clock.begin(WAITING);

    advance(120_000);
    assert.equal(completed(), 0, 'the scene the learner left cannot advance the one they are on');
  });

  it('ignores a recording from the previous scene ending late', () => {
    const { clock, advance, completed } = harness();
    clock.begin(NARRATED);
    clock.cancel();

    clock.narrationEnded();
    advance(120_000);
    assert.equal(completed(), 0);
  });

  it('does not carry a finished clock into the scene that follows', () => {
    const { clock, advance, completed } = harness();
    clock.begin(NARRATED);
    clock.narrationEnded();
    advance(6000);
    assert.equal(completed(), 1);

    clock.begin(WAITING);
    advance(120_000);
    assert.equal(completed(), 1, 'the new scene starts from nothing');
  });
});
