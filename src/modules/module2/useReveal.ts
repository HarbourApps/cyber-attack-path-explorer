import { createContext, useContext, useEffect, useRef, useState } from 'react';

import type { NarrationTimeSource } from '../../components/ui/usePlayback';
import { cueCountAt, SILENT_MAX_GAP_MS } from './cues.ts';

/**
 * What the transport is currently doing, shared with every scene below it.
 *
 * Module 02's playback controls do not only drive narration. For a learner who
 * keeps the module muted, the thing that is actually "playing" is the scene
 * itself: messages arriving one after another, a timeline assembling, recovery
 * checks failing one at a time. Pause has to stop *that*, and the speed control
 * has to change *that*, or both are dead controls whenever the audio is off.
 */
export interface ScenePacing {
  paused: boolean;
  /** Playback speed. Reveals divide their interval by it, as audio does. */
  rate: number;
  /** Where the narration has reached, for scenes that follow the voice. */
  narration: NarrationTimeSource | null;
}

export const ScenePacingContext = createContext<ScenePacing>({
  paused: false,
  rate: 1,
  narration: null,
});

/**
 * Reveals a list one item at a time.
 *
 * This is Module 02's pacing tool for sequences the narration does not describe
 * — a status board going down, recovery checks running. Messages arriving one
 * after another is what makes a morning feel like it is going wrong; the same
 * five lines printed at once would only be a list.
 *
 * It lives in its own file for the same reason the other hooks in this codebase
 * do: a module that exports both components and a hook cannot hot-reload.
 */
export function useReveal(total: number, intervalMs = 1100, enabled = true): number {
  const { paused, rate } = useContext(ScenePacingContext);
  const [count, setCount] = useState(() => (total > 0 ? 1 : 0));

  useEffect(() => {
    if (!enabled || paused || count >= total) return;
    const timer = setTimeout(() => setCount((c) => c + 1), intervalMs / rate);
    return () => clearTimeout(timer);
  }, [count, total, intervalMs, enabled, paused, rate]);

  return count;
}

/**
 * Reveals a list against the narration, one cue at a time.
 *
 * Where `useReveal` counts on a timer, this follows the voice: it reads the
 * track's own position, so a cue lands on the phrase it belongs to whatever the
 * learner does to playback. Pausing freezes the picture with the voice, a faster
 * speed brings every cue forward by exactly as much as it brings the words
 * forward, and stepping to another scene ends the whole thing — the position
 * comes from the audio element the scene owns, and that element is torn down
 * with the scene.
 *
 * With narration off, missing or blocked there is no voice to follow, so the
 * same schedule is run on a clock of its own. The rhythm is identical; it simply
 * is not tied to anything. Pause and speed still apply.
 */
export function useCuedReveal(cues: readonly number[]): number {
  const { paused, rate, narration } = useContext(ScenePacingContext);
  const [count, setCount] = useState(0);
  /** Null while a track is driving the scene; seconds elapsed when one is not. */
  const [selfPaced, setSelfPaced] = useState(false);
  const elapsedRef = useRef(0);

  /* Follow the voice while there is one. */
  useEffect(() => {
    if (!narration) {
      setSelfPaced(true);
      return;
    }
    return narration.subscribe((seconds) => {
      if (seconds === null) {
        setSelfPaced(true);
        return;
      }
      setSelfPaced(false);
      elapsedRef.current = seconds;
      setCount(cueCountAt(cues, seconds));
    });
  }, [cues, narration]);

  /* Nothing is speaking: keep the same schedule on the scene's own clock. */
  useEffect(() => {
    if (!selfPaced || paused || count >= cues.length) return;
    const gap = Math.max(0, cues[count] - elapsedRef.current) * 1000;
    const timer = setTimeout(() => {
      elapsedRef.current = cues[count];
      setCount((c) => c + 1);
    }, Math.min(gap, SILENT_MAX_GAP_MS) / rate);
    return () => clearTimeout(timer);
  }, [selfPaced, paused, rate, count, cues]);

  return count;
}
