import { useEffect } from 'react';

import type { JourneyStep } from '../../engine/types';

/** How many stages ahead to warm. Two is enough at any of the stage lengths. */
const LOOK_AHEAD = 3;

/**
 * Warms the artwork for the stages that are about to play.
 *
 * Stages are timed, so a visual that starts downloading when its stage appears
 * can arrive after the learner has already moved on. Fetching a couple of
 * stages ahead keeps the pictures instant without loading the whole scenario's
 * artwork up front — the browser cache does the rest.
 */
export function usePrefetchMedia(
  journey: readonly JourneyStep[],
  index: number,
  active: boolean,
  currentNarrationAudio?: string,
) {
  useEffect(() => {
    if (active) {
      for (const step of journey.slice(index, index + LOOK_AHEAD)) {
        if (!step.media) continue;
        const image = new Image();
        image.decoding = 'async';
        image.src = step.media.src;
      }
    }

    const audioPaths = new Set<string>();
    if (currentNarrationAudio) audioPaths.add(currentNarrationAudio);

    const nextStart = currentNarrationAudio === journey[index]?.pacing?.narrationAudio ? index + 1 : index;
    for (const step of journey.slice(nextStart)) {
      const path = step.pacing?.narrationAudio;
      if (!path || audioPaths.has(path)) continue;
      audioPaths.add(path);
      break;
    }

    for (const path of audioPaths) {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.src = path;
      audio.load();
    }
  }, [journey, index, active, currentNarrationAudio]);
}
