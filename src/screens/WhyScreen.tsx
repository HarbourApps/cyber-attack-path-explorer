/**
 * "Why did the attack succeed?"
 *
 * The four weaknesses the attack relied on arrive one at a time, and then all
 * four stay. Selecting one fills the single detail area beneath: what the
 * weakness creates, what it could lead to, and what kind of control helps. The
 * cards never move or disappear, so the screen reads as four options with one
 * of them chosen, and it still fits one viewport.
 *
 * The stagger fails *visible*, which is the whole trick. A card is hidden only
 * while it carries `why__item--pending`, and the only thing that class can do
 * is hide: the resting state in CSS is a card you can see. So if a timer is
 * throttled, delayed or never fires at all, the worst outcome is four cards
 * appearing at once.
 *
 * It used to work the other way round — hidden by default, shown by a counter
 * that was gated on `playback.paused` — so a learner who paused the narration
 * to read at their own pace was left looking at one card with the other three
 * rendered at `opacity: 0` and nothing able to advance the counter. Nothing
 * about how the story is being played may decide whether the answer to the
 * question in the heading is on screen.
 *
 * This is the only place the detailed vulnerability explanations appear; the
 * layer introductions later in the journey deliberately do not repeat them.
 */

import { useEffect, useState } from 'react';

import { Icon } from '../components/icons/Icon';
import { PlaybackControls } from '../components/ui/PlaybackControls';
import type { Playback } from '../components/ui/usePlayback';
import { useActionFocus } from '../components/ui/useActionFocus';
import type { Scenario, WeaknessStepData } from '../engine/types';

interface WhyScreenProps {
  scenario: Scenario;
  step: WeaknessStepData;
  playback: Playback;
  onBack: () => void;
  onContinue: () => void;
}

/** How long between one card arriving and the next. */
const REVEAL_INTERVAL = 400;

export function WhyScreen({ scenario, step, playback, onBack, onContinue }: WhyScreenProps) {
  const total = scenario.posture.length;
  const [revealed, setRevealed] = useState(1);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const actionRef = useActionFocus(step.id, !step.pacing?.narrationAudio);

  /*
   * One card, then the next. This runs on nothing but its own clock — not the
   * narration, not pause, not whether the stage is on screen — and it only ever
   * counts up, so it always reaches the last card and stops.
   */
  useEffect(() => {
    if (revealed >= total) return;
    const timer = window.setTimeout(() => setRevealed((n) => n + 1), REVEAL_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [revealed, total]);

  const open = selectedIndex === null ? null : scenario.posture[selectedIndex];

  return (
    <div className="screen screen--centred why">
      <div>
        <h1 className="why__title">{step.heading}</h1>
        <p className="why__lead">{step.lead}</p>
      </div>

      {/*
        Four options, one of them chosen. Selecting is the only thing a card
        does — there is nothing here to close, so the card carries no dismiss
        control: the one cross on it is the status icon saying "weak".
      */}
      <ul className="why__list">
        {scenario.posture.map((item, index) => {
          const isSelected = selectedIndex === index;
          /* The class can only hide, and only until this card's turn. */
          const pending = index >= revealed;
          return (
            <li key={item.label} className={pending ? 'why__item--pending' : undefined}>
              <button
                type="button"
                className={`why__item${isSelected ? ' why__item--open' : ''}`}
                onClick={() => setSelectedIndex(index)}
                aria-pressed={isSelected}
                aria-controls="why-detail"
              >
                <span className={`why__icon why__icon--${item.status}`} aria-hidden="true">
                  <Icon name={item.status === 'weak' ? 'cross' : 'alert'} size={15} />
                </span>
                <span className="why__body">
                  <span className="why__label">{item.label}</span>
                  <span className="why__explanation">{item.explanation}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="why__detail" id="why-detail" aria-live="polite">
        {open ? (
          <dl key={open.label} className="why__detail-grid">
            <div>
              <dt>What vulnerability does this create?</dt>
              <dd>{open.vulnerability}</dd>
            </div>
            <div>
              <dt>What could happen?</dt>
              <dd>{open.consequence}</dd>
            </div>
            <div>
              <dt>What helps?</dt>
              <dd>{open.mitigation}</dd>
            </div>
          </dl>
        ) : (
          <p className="why__detail-empty">
            Select any weakness above for a short explanation of what it creates and what reduces
            it.
          </p>
        )}
      </div>

      <div className="why__actions">
        <button ref={actionRef} className="btn btn--primary btn--lg" onClick={onContinue}>
          {step.actionLabel}
          <Icon name="arrow-right" size={17} />
        </button>
      </div>

      {/* Same transport, in the same place, as every other story screen. */}
      <div className="stage-controls">
        <PlaybackControls
          playback={playback}
          onBack={onBack}
          onForward={onContinue}
          canGoBack
          canGoForward
        />
      </div>
    </div>
  );
}
