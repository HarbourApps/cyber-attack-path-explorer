/**
 * The playback control area.
 *
 * Deliberately small: the journey plays itself, and this is the handful of
 * controls a learner needs to take that back — step back over something they
 * missed, stop it, step on, watch a stage again, or change how fast the story
 * runs.
 *
 * `data-playback` marks the group as somewhere focus belongs to the learner:
 * `useActionFocus` will not pull focus out of it when the next stage arrives.
 */

import { Icon } from '../icons/Icon';
import type { Playback } from './usePlayback';

interface PlaybackControlsProps {
  playback: Playback;
  /**
   * Stage navigation. Omit both on a screen that owns its own progression —
   * the summary and the knowledge check are the learner's to move on from, so
   * they carry the narration controls without a way to step over them.
   */
  onBack?: () => void;
  onForward?: () => void;
  canGoBack?: boolean;
  canGoForward?: boolean;
}

/** "1×" rather than "1x", and no trailing zero on the halves. */
const formatRate = (rate: number) => `${rate}×`;

export function PlaybackControls({
  playback,
  onBack,
  onForward,
  canGoBack,
  canGoForward,
}: PlaybackControlsProps) {
  const {
    paused,
    toggle,
    replay,
    rate,
    cycleRate,
    narrationEnabled,
    hasNarration,
    toggleNarration,
  } = playback;

  return (
    <div className="playback" data-playback>
      <div className="playback__group" role="group" aria-label="Playback">
        {onBack && (
          <button
            type="button"
            className="playback__btn playback__btn--icon"
            onClick={onBack}
            disabled={!canGoBack}
            title="Previous stage"
            aria-label="Previous stage"
          >
            <Icon name="step-back" size={12} />
          </button>
        )}

        <button
          type="button"
          className="playback__btn"
          onClick={toggle}
          aria-label={
            hasNarration && narrationEnabled
              ? paused
                ? 'Resume narration'
                : 'Pause narration'
              : paused
                ? 'Resume playback'
                : 'Pause playback'
          }
        >
          <Icon name={paused ? 'play' : 'pause'} size={12} />
          {paused ? 'Resume' : 'Pause'}
        </button>

        {onForward && (
          <button
            type="button"
            className="playback__btn playback__btn--icon"
            onClick={onForward}
            disabled={!canGoForward}
            title="Next stage"
            aria-label="Next stage"
          >
            <Icon name="step-forward" size={12} />
          </button>
        )}

        <button
          type="button"
          className="playback__btn playback__btn--icon"
          onClick={replay}
          title="Show this stage again"
          aria-label={hasNarration && narrationEnabled ? 'Replay narration' : 'Show this stage again'}
        >
          <Icon name="restart" size={12} />
        </button>

        <button
          type="button"
          className="playback__btn playback__btn--narration"
          onClick={toggleNarration}
          aria-label={narrationEnabled ? 'Disable narration' : 'Enable narration'}
          aria-pressed={narrationEnabled}
        >
          <Icon name={narrationEnabled ? 'volume' : 'volume-off'} size={12} />
          Narration {narrationEnabled ? 'On' : 'Off'}
        </button>

        <button
          type="button"
          className="playback__btn playback__btn--rate"
          onClick={cycleRate}
          title="Playback speed"
          aria-label={`Playback speed: ${formatRate(rate)}. Select to change.`}
        >
          {formatRate(rate)}
        </button>
      </div>
    </div>
  );
}
