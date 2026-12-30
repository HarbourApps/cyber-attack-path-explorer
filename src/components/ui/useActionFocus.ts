import { useEffect, useRef } from 'react';

/**
 * Keeps the primary action focused as the journey moves from card to card, so
 * the whole story can be walked with the Enter key.
 *
 * It only takes focus when nothing meaningful has it — the body, or the button
 * that was just replaced. If the learner has tabbed to a details toggle or an
 * expandable weakness card, focus is left exactly where they put it.
 *
 * Focusing never scrolls: on a tall step the action sits below the fold, and
 * scrolling to it would push the heading out of view before it has been read.
 */
export function useActionFocus(key: string, enabled = true) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const el = document.activeElement;
    // The playback controls are the learner's own — a stage arriving must never
    // pull focus off the Pause button while they are using it.
    if (el?.closest('[data-playback]')) return;
    if (!el || el === document.body || el.tagName === 'BUTTON')
      ref.current?.focus({ preventScroll: true });
  }, [enabled, key]);

  return ref;
}
