/**
 * The clock behind a stage that plays itself.
 *
 * `usePlayback` owns the audio element and the React state; everything about
 * *when* a stage is allowed to end lives here. Keeping it free of React, of the
 * DOM and of real time is what makes the pacing rules testable without a
 * browser — the timer functions and the clock reading are injected.
 *
 * A stage ends when both of its clocks have finished:
 *
 *   narration  the track has played out, plus a short natural pause. With
 *              narration off, missing or blocked, the stage's own reading time
 *              stands in for it.
 *   floor      the least time the stage may be on screen at all, so a scene
 *              carrying a picture and a six-second recording is not gone before
 *              either has registered.
 *
 * Two rules the rest of the product depends on:
 *
 * 1. A stage that waits for the learner (`durationMs: null`) never completes.
 *    Narration still plays; it simply does not move anything. The stage becomes
 *    automatic only when the caller says so — which, in Module 02, is the
 *    moment a required interaction is finished.
 * 2. `begin` drops everything the previous stage had pending, and a completion
 *    is only ever reported once. A timer belonging to a stage the learner has
 *    already left can never advance the one they are on.
 */

/** What one stage is paced by. */
export interface StageTiming {
  /**
   * Reading time for the stage, used when there is no narration to follow.
   * `null` means the stage waits for the learner and never leaves on its own.
   */
  durationMs: number | null;
  /** The least time an automatic stage stays on screen. */
  minVisibleMs?: number;
  /** The natural pause after narration ends, before the stage is left. */
  postNarrationDelayMs?: number;
  /**
   * Whether a narration track is expected to play. Read when the stage begins;
   * after that the clock is told what actually happened, through
   * `narrationEnded` and `narrationSkipped`.
   */
  narrated: boolean;
}

export interface StageClockDeps {
  now: () => number;
  setTimer: (run: () => void, ms: number) => number;
  clearTimer: (id: number) => void;
  /** Called once per stage, when every clock it waits on has run out. */
  onComplete: () => void;
  /** Told whenever a countdown starts or stops, for the transport. */
  onRunningChange?: (running: boolean) => void;
}

export interface StageClock {
  /** Start a new stage. Anything the previous one had pending is dropped. */
  begin: (timing: StageTiming) => void;
  /**
   * Re-pace the stage in place. This is how a required interaction being
   * completed turns a waiting stage into an automatic one without restarting —
   * or re-triggering — the narration that is already playing over it.
   */
  update: (timing: StageTiming) => void;
  /** The narration track finished playing. */
  narrationEnded: () => void;
  /** No narration will play after all: reading time takes over. */
  narrationSkipped: () => void;
  /** Covers both the learner pausing and the journey being obscured. */
  setSuspended: (suspended: boolean) => void;
  setRate: (rate: number) => void;
  /** Drop everything pending, without completing. */
  cancel: () => void;
  /** How long is left, in real milliseconds, or `null` when nothing is counting. */
  remainingMs: () => number | null;
}

/** Where the stage's narration has got to. */
type NarrationState = 'playing' | 'over' | 'absent';

/** One countdown. `scaled` divides the wait by the playback rate, as audio does. */
interface Countdown {
  /** Content still to run, in unscaled milliseconds. `null` while unarmed. */
  remaining: number | null;
  done: boolean;
  scaled: boolean;
  timer: number | null;
  startedAt: number;
  startedRate: number;
}

const idle = (): Countdown => ({
  remaining: null,
  done: false,
  scaled: false,
  timer: null,
  startedAt: 0,
  startedRate: 1,
});

export function createStageClock(deps: StageClockDeps): StageClock {
  const { now, setTimer, clearTimer, onComplete, onRunningChange } = deps;

  /* The narration clock and the minimum-visible floor, counting in parallel. */
  let narration = idle();
  let floor = idle();

  let timing: StageTiming = { durationMs: null, narrated: false };
  let narrationState: NarrationState = 'absent';
  let rate = 1;
  let suspended = false;
  let completed = false;
  let running = false;

  const automatic = () => timing.durationMs !== null;

  const setRunning = (value: boolean) => {
    if (running === value) return;
    running = value;
    onRunningChange?.(value);
  };

  const counting = () => narration.timer !== null || floor.timer !== null;

  const hold = (countdown: Countdown) => {
    if (countdown.timer === null) return;
    clearTimer(countdown.timer);
    countdown.timer = null;
    const elapsed = Math.max(0, now() - countdown.startedAt);
    const spent = countdown.scaled ? elapsed * countdown.startedRate : elapsed;
    countdown.remaining = Math.max(0, (countdown.remaining ?? 0) - spent);
  };

  const run = (countdown: Countdown) => {
    if (countdown.done || countdown.remaining === null || countdown.timer !== null) return;
    if (suspended) return;

    const wait = countdown.scaled ? countdown.remaining / rate : countdown.remaining;
    if (wait <= 0) {
      countdown.remaining = 0;
      countdown.done = true;
      return;
    }

    countdown.startedAt = now();
    countdown.startedRate = rate;
    countdown.timer = setTimer(() => {
      countdown.timer = null;
      countdown.remaining = 0;
      countdown.done = true;
      settle();
    }, wait);
    setRunning(true);
  };

  /** Gives a countdown fresh content and starts it. */
  const arm = (countdown: Countdown, ms: number, scaled: boolean) => {
    hold(countdown);
    countdown.remaining = Math.max(0, ms);
    countdown.done = false;
    countdown.scaled = scaled;
    run(countdown);
  };

  /** Completes the stage once both clocks have run out. */
  const settle = () => {
    if (!counting()) setRunning(false);
    if (completed || !automatic()) return;
    if (!narration.done || !floor.done) return;
    completed = true;
    setRunning(false);
    onComplete();
  };

  /**
   * The narration side of the pacing, given where the track has got to.
   * A track still playing is its own clock: nothing is scheduled until it ends.
   */
  const armNarrationClock = () => {
    if (!automatic()) return;
    switch (narrationState) {
      case 'playing':
        narration.done = false;
        return;
      case 'over':
        arm(narration, timing.postNarrationDelayMs ?? 0, false);
        return;
      case 'absent':
        arm(narration, timing.durationMs ?? 0, true);
    }
  };

  return {
    begin(next) {
      hold(narration);
      hold(floor);
      narration = idle();
      floor = idle();
      timing = next;
      narrationState = next.narrated ? 'playing' : 'absent';
      completed = false;
      setRunning(false);

      if (!automatic()) return;
      arm(floor, timing.minVisibleMs ?? 0, true);
      armNarrationClock();
      settle();
    },

    update(next) {
      const wasAutomatic = automatic();
      timing = next;

      if (!automatic()) {
        /* Back to waiting for the learner: nothing pending may fire. */
        hold(narration);
        hold(floor);
        narration.done = false;
        floor.done = false;
        setRunning(false);
        return;
      }

      if (wasAutomatic) return;

      /*
       * The stage has just become automatic — a required interaction is
       * finished. The floor starts from this moment, which is what gives the
       * learner time with whatever their action revealed; a track already
       * playing carries on and still has the final say.
       */
      arm(floor, timing.minVisibleMs ?? 0, true);
      if (narrationState === 'over') {
        /* It played out while the stage was still waiting: nothing to hold. */
        narration.remaining = 0;
        narration.done = true;
      } else {
        armNarrationClock();
      }
      settle();
    },

    narrationEnded() {
      narrationState = 'over';
      if (!automatic()) {
        /* Nothing to move. Remembered, so a later gate does not wait on it. */
        narration.remaining = 0;
        narration.done = true;
        setRunning(false);
        return;
      }
      arm(narration, timing.postNarrationDelayMs ?? 0, false);
      settle();
    },

    narrationSkipped() {
      narrationState = 'absent';
      if (!automatic()) {
        narration.done = false;
        return;
      }
      arm(narration, timing.durationMs ?? 0, true);
      settle();
    },

    setSuspended(next) {
      if (suspended === next) return;
      suspended = next;
      if (next) {
        hold(narration);
        hold(floor);
        setRunning(false);
        return;
      }
      run(narration);
      run(floor);
      settle();
    },

    setRate(next) {
      if (next === rate) return;
      /* Re-scale whatever is counting: the content left is unchanged. */
      hold(narration);
      hold(floor);
      rate = next;
      run(narration);
      run(floor);
      settle();
    },

    cancel() {
      hold(narration);
      hold(floor);
      narration = idle();
      floor = idle();
      completed = true;
      setRunning(false);
    },

    remainingMs() {
      const left = [narration, floor]
        .filter((countdown) => !countdown.done && countdown.remaining !== null)
        .map((countdown) => {
          const elapsed = countdown.timer === null ? 0 : Math.max(0, now() - countdown.startedAt);
          const spent = countdown.scaled ? elapsed * countdown.startedRate : elapsed;
          const remaining = Math.max(0, (countdown.remaining ?? 0) - spent);
          return countdown.scaled ? remaining / rate : remaining;
        });
      return left.length === 0 ? null : Math.max(...left);
    },
  };
}
