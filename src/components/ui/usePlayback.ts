import { useCallback, useEffect, useRef, useState } from 'react';

import { createStageClock, type StageTiming } from './stageClock';

/** Speeds the learner can choose between, slowest first. */
export const RATES = [0.5, 1, 1.5, 2] as const;

/**
 * Browsers that can hold a voice at its own pitch while it plays faster, and
 * the two vendor spellings still in the wild. Narration read at 1.5× should
 * sound like someone speaking quickly, not like a different person.
 */
type PitchPreservingAudio = HTMLAudioElement & {
  preservesPitch?: boolean;
  mozPreservesPitch?: boolean;
  webkitPreservesPitch?: boolean;
};

function keepPitch(audio: HTMLAudioElement) {
  const track = audio as PitchPreservingAudio;
  if ('preservesPitch' in track) track.preservesPitch = true;
  if ('mozPreservesPitch' in track) track.mozPreservesPitch = true;
  if ('webkitPreservesPitch' in track) track.webkitPreservesPitch = true;
}

export interface PlaybackOptions {
  /** Identifies the current stage. Changing it starts the stage afresh. */
  stageKey: string;
  /** Fallback duration, or `null` when the stage waits for the learner. */
  durationMs: number | null;
  /**
   * The least time an automatic stage stays on screen, whatever the narration
   * does. A stage carrying a picture and a six-second recording should not be
   * gone before either has registered.
   *
   * It is also what a stage holds for once a required interaction is finished:
   * the clock starts when `durationMs` stops being `null`, so the learner gets
   * this long with whatever their action revealed.
   */
  minVisibleMs?: number;
  /** Optional narration. Its `ended` event replaces the fallback clock. */
  narrationAudio?: string;
  /** Natural hold after narrated automatic stages. */
  postNarrationDelayMs?: number;
  /** False while the intro is idle or a modal obscures the journey. */
  active?: boolean;
  /**
   * Speeds this experience offers, slowest first. Defaults to `RATES`; a module
   * whose narration suits a narrower spread can supply its own.
   */
  rates?: readonly number[];
  /** Called once when an automatic stage is complete. */
  onElapsed: () => void;
  /** Lets a parent that derives pacing from narration mode stay in sync. */
  onNarrationEnabledChange?: (enabled: boolean) => void;
}

export type PlaybackState =
  | 'loading'
  | 'playing'
  | 'paused'
  | 'completed'
  | 'waiting-for-input';

/**
 * Where the narration has got to, for scenes that follow the voice.
 *
 * A subscriber is given the track's `currentTime` in seconds while it plays, and
 * `null` whenever no narration is driving the stage — muted, missing, blocked,
 * or simply not yet started. Reading the audio clock rather than counting from
 * the stage's start is what keeps a cue on the word it belongs to: pausing
 * freezes it, changing speed moves it at the new speed, and stepping to another
 * scene ends it.
 */
export interface NarrationTimeSource {
  /** Delivers the current position immediately, then on every frame. */
  subscribe: (listener: (seconds: number | null) => void) => () => void;
}

export interface Playback {
  paused: boolean;
  running: boolean;
  state: PlaybackState;
  /** Duration used by the unobtrusive visual progress line. */
  durationMs: number | null;
  /** Actual audio progress, when the current stage has a narration track. */
  progress: number | null;
  /** The clock a cued scene follows. */
  narrationTime: NarrationTimeSource;
  rate: number;
  nonce: number;
  narrationEnabled: boolean;
  hasNarration: boolean;
  cycleRate: () => void;
  pause: () => void;
  resume: () => void;
  toggle: () => void;
  replay: () => void;
  toggleNarration: () => void;
  /** Starts playback synchronously from a learner gesture when required. */
  activate: () => void;
}

/**
 * Owns the one active narration track, and hands the timing to `stageClock`.
 *
 * Narrated automatic stages advance from the audio `ended` event, followed by
 * the configured breathing space — and never before the stage's minimum
 * visible time has passed. If audio cannot play, the stage duration takes over.
 * Stages that wait for the learner play their narration and then stay put,
 * until the caller re-paces them by supplying a duration.
 */
export function usePlayback({
  stageKey,
  durationMs,
  minVisibleMs = 0,
  narrationAudio,
  postNarrationDelayMs = 0,
  active = true,
  rates = RATES,
  onElapsed,
  onNarrationEnabledChange,
}: PlaybackOptions): Playback {
  const [paused, setPaused] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [rate, setRate] = useState(1);
  const [narrationEnabled, setNarrationEnabled] = useState(true);
  const [running, setRunning] = useState(false);
  const [state, setState] = useState<PlaybackState>(
    narrationAudio ? 'loading' : durationMs === null ? 'waiting-for-input' : 'playing',
  );
  const [progress, setProgress] = useState<number | null>(null);
  const [progressDurationMs, setProgressDurationMs] = useState<number | null>(durationMs);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pausedRef = useRef(paused);
  const activeRef = useRef(active);
  const rateRef = useRef(rate);
  const ratesRef = useRef(rates);
  ratesRef.current = rates;
  const stageTokenRef = useRef(0);
  const onElapsedRef = useRef(onElapsed);
  const onNarrationEnabledChangeRef = useRef(onNarrationEnabledChange);

  /*
   * The pacing the stage is currently on. Held in a ref as well as in props so
   * that a change to it — a gate opening, say — can be applied to the running
   * stage without the audio being torn down and started again.
   */
  const narrated = narrationEnabled && Boolean(narrationAudio);
  const timing: StageTiming = { durationMs, minVisibleMs, postNarrationDelayMs, narrated };
  const timingRef = useRef(timing);
  timingRef.current = timing;
  const pacingKey = `${durationMs}|${minVisibleMs}|${postNarrationDelayMs}`;
  const appliedPacingRef = useRef(pacingKey);

  useEffect(() => {
    onElapsedRef.current = onElapsed;
  }, [onElapsed]);

  useEffect(() => {
    onNarrationEnabledChangeRef.current = onNarrationEnabledChange;
  }, [onNarrationEnabledChange]);

  /** The one clock for this experience; stages begin and end on it. */
  const clockRef = useRef<ReturnType<typeof createStageClock> | null>(null);
  if (clockRef.current === null) {
    clockRef.current = createStageClock({
      now: () => performance.now(),
      setTimer: (run, ms) => window.setTimeout(run, ms),
      clearTimer: (id) => window.clearTimeout(id),
      onComplete: () => onElapsedRef.current(),
      onRunningChange: setRunning,
    });
  }
  const clock = clockRef.current;

  /** How long the progress line has to run: the longer of the two clocks. */
  const syncProgress = useCallback(() => {
    const { durationMs: fallback, minVisibleMs: floor, postNarrationDelayMs: hold } =
      timingRef.current;
    if (fallback === null) {
      setProgressDurationMs(null);
      return;
    }

    const audio = audioRef.current;
    const narrationMs =
      audio && Number.isFinite(audio.duration)
        ? ((audio.duration - (audio.ended ? audio.duration : audio.currentTime)) * 1000) /
            rateRef.current +
          (hold ?? 0)
        : fallback / rateRef.current;

    setProgressDurationMs(Math.round(Math.max(narrationMs, (floor ?? 0) / rateRef.current)));
  }, []);

  const syncAudioProgress = useCallback((audio: HTMLAudioElement) => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
      setProgress(audio.ended ? 1 : 0);
      return;
    }
    setProgress(Math.max(0, Math.min(1, audio.ended ? 1 : audio.currentTime / audio.duration)));
  }, []);

  /*
   * The narration clock, published to whoever is following it.
   *
   * A frame loop *and* the element's own `timeupdate`. The frame loop is what
   * puts a cue on the word it belongs to — `timeupdate` fires about four times a
   * second, which is fine for a progress bar and not for that. But frames stop
   * in a background tab while the audio plays on, so `timeupdate` stays as the
   * backstop: a learner who looks away and comes back finds the picture where
   * the voice is, not where it was when they left.
   */
  const cueListenersRef = useRef(new Set<(seconds: number | null) => void>());
  const cueValueRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);

  const emitCue = useCallback((seconds: number | null) => {
    cueValueRef.current = seconds;
    for (const listener of cueListenersRef.current) listener(seconds);
  }, []);

  const stopCueLoop = useCallback(() => {
    if (frameRef.current === null) return;
    cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
  }, []);

  const runCueLoop = useCallback(() => {
    stopCueLoop();
    const step = () => {
      const audio = audioRef.current;
      if (!audio || !audio.getAttribute('src')) {
        frameRef.current = null;
        return;
      }
      emitCue(audio.currentTime);
      /* Frozen at its last position while paused; no need to keep looping. */
      if (audio.paused || audio.ended) {
        frameRef.current = null;
        return;
      }
      frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  }, [emitCue, stopCueLoop]);

  const narrationTime = useRef<NarrationTimeSource>({
    subscribe: (listener) => {
      cueListenersRef.current.add(listener);
      listener(cueValueRef.current);
      return () => cueListenersRef.current.delete(listener);
    },
  }).current;

  const stopAudio = useCallback(() => {
    stopCueLoop();
    const audio = audioRef.current;
    if (!audio) return;
    audio.onloadedmetadata = null;
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    audioRef.current = null;
    setProgress(null);
  }, [stopCueLoop]);

  const playAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || pausedRef.current || !activeRef.current) return;
    setState('playing');
    setRunning(true);
    void audio.play().catch((error) => {
      // Pausing or replacing a track can reject an in-flight play request.
      // That is expected cancellation, not a failed narration asset.
      if (
        audioRef.current !== audio ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }
      console.warn('Narration unavailable; using the configured stage timing.', error);
      stopAudio();
      setState(timingRef.current.durationMs === null ? 'waiting-for-input' : 'playing');
      clock.narrationSkipped();
      emitCue(null);
      syncProgress();
    });
    runCueLoop();
  }, [clock, emitCue, runCueLoop, stopAudio, syncProgress]);

  // Prepare each stage once. Replay deliberately changes `nonce` and rebuilds it.
  useEffect(() => {
    const token = ++stageTokenRef.current;
    stopAudio();
    setState(narrationEnabled && narrationAudio ? 'loading' : durationMs === null ? 'waiting-for-input' : 'playing');
    clock.begin(timingRef.current);
    appliedPacingRef.current = `${timingRef.current.durationMs}|${timingRef.current.minVisibleMs}|${timingRef.current.postNarrationDelayMs}`;
    clock.setSuspended(pausedRef.current || !activeRef.current);

    if (narrationEnabled && narrationAudio) {
      const audio = new Audio(narrationAudio);
      audio.preload = 'auto';
      keepPitch(audio);
      audio.playbackRate = rateRef.current;
      audioRef.current = audio;
      /* The scene starts at the top of its own track, not the last one's. */
      emitCue(0);
      setProgress(0);
      syncProgress();

      audio.onloadedmetadata = () => {
        if (stageTokenRef.current !== token) return;
        syncAudioProgress(audio);
        syncProgress();
      };

      audio.ontimeupdate = () => {
        if (stageTokenRef.current !== token) return;
        syncAudioProgress(audio);
        emitCue(audio.currentTime);
      };

      audio.onended = () => {
        if (stageTokenRef.current !== token) return;
        setRunning(false);
        stopCueLoop();
        setState('completed');
        setProgress(1);
        emitCue(audio.duration);
        clock.narrationEnded();
        syncProgress();
      };

      audio.onerror = () => {
        if (stageTokenRef.current !== token) return;
        console.warn('Narration unavailable; using the configured stage timing.', narrationAudio);
        stopAudio();
        setState(timingRef.current.durationMs === null ? 'waiting-for-input' : 'playing');
        clock.narrationSkipped();
        emitCue(null);
        syncProgress();
      };

      if (activeRef.current && !pausedRef.current) playAudio();
    } else {
      setState(durationMs === null ? 'waiting-for-input' : 'playing');
      clock.narrationSkipped();
      /* Nothing is speaking: a cued scene runs on its own clock instead. */
      emitCue(null);
      syncProgress();
    }

    return () => {
      /*
       * The stage is over. Bumping the token orphans any `ended`, `error` or
       * metadata callback still in flight, and the clock drops whatever it had
       * pending — so a stage the learner has left cannot advance the one they
       * have arrived at.
       */
      stageTokenRef.current++;
      clock.cancel();
      stopAudio();
      emitCue(null);
    };
  }, [
    stageKey,
    nonce,
    narrationAudio,
    narrationEnabled,
    clock,
    emitCue,
    playAudio,
    stopAudio,
    stopCueLoop,
    syncProgress,
  ]);

  /*
   * Re-pacing without restarting. Module 02 uses this: a scene that was waiting
   * for the learner is given a duration the moment its required interaction is
   * done, and the narration playing over it carries on undisturbed.
   */
  useEffect(() => {
    if (appliedPacingRef.current === pacingKey) return;
    appliedPacingRef.current = pacingKey;
    clock.update(timingRef.current);
    syncProgress();
  }, [pacingKey, clock, syncProgress]);

  // Modals suspend both audio and the current visual clock without resetting.
  useEffect(() => {
    activeRef.current = active;
    clock.setSuspended(pausedRef.current || !active);
    if (!active) {
      audioRef.current?.pause();
      if (audioRef.current && !audioRef.current.ended) setState('paused');
      setRunning(false);
      return;
    }
    if (pausedRef.current) return;
    if (audioRef.current && !audioRef.current.ended) playAudio();
  }, [active, clock, playAudio]);

  // Pause and Resume preserve the audio timestamp and whichever delay is active.
  useEffect(() => {
    pausedRef.current = paused;
    clock.setSuspended(paused || !activeRef.current);
    if (paused) {
      audioRef.current?.pause();
      if (audioRef.current && !audioRef.current.ended) setState('paused');
      setRunning(false);
      return;
    }
    if (!activeRef.current) return;
    if (audioRef.current && !audioRef.current.ended) playAudio();
  }, [paused, clock, playAudio]);

  // Audio changes speed in place. Timed pacing keeps the same remaining content.
  useEffect(() => {
    if (rateRef.current === rate) return;
    rateRef.current = rate;
    clock.setRate(rate);

    const audio = audioRef.current;
    if (audio) audio.playbackRate = rate;
    syncProgress();
  }, [rate, clock, syncProgress]);

  const pause = useCallback(() => {
    pausedRef.current = true;
    setPaused(true);
  }, []);
  const resume = useCallback(() => {
    pausedRef.current = false;
    setPaused(false);
  }, []);
  const toggle = useCallback(() => {
    setPaused((value) => {
      pausedRef.current = !value;
      return !value;
    });
  }, []);
  const replay = useCallback(() => setNonce((value) => value + 1), []);
  const toggleNarration = useCallback(
    () =>
      setNarrationEnabled((value) => {
        const next = !value;
        onNarrationEnabledChangeRef.current?.(next);
        return next;
      }),
    [],
  );
  const activate = useCallback(() => {
    activeRef.current = true;
    if (pausedRef.current) return;
    clock.setSuspended(false);
    if (audioRef.current) playAudio();
  }, [clock, playAudio]);
  const cycleRate = useCallback(
    () =>
      setRate((current) => {
        const list = ratesRef.current;
        const at = list.indexOf(current);
        return list[(at === -1 ? 0 : at + 1) % list.length];
      }),
    [],
  );

  return {
    paused,
    running,
    state,
    durationMs: progressDurationMs,
    progress,
    narrationTime,
    rate,
    nonce,
    narrationEnabled,
    hasNarration: Boolean(narrationAudio),
    cycleRate,
    pause,
    resume,
    toggle,
    replay,
    toggleNarration,
    activate,
  };
}
