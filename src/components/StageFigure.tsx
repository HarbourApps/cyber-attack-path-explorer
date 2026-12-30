/**
 * The visual half of a teaching stage.
 *
 * The artwork carries what happened — an inbox, a fake sign-in page, a security
 * alert, a file list — so the words next to it can stay short. It is sized to
 * be read where it sits: the full-size view is a convenience, not the only way
 * to make sense of the screen.
 *
 * Nothing here is interactive except that full-size view. The buttons drawn
 * *inside* the illustrations belong to the picture, not to this application.
 */

import { useEffect, useRef, useState } from 'react';

import { Icon } from './icons/Icon';
import type { MediaPlaceholder, StageMedia } from '../engine/types';

interface StageFigureProps {
  media: StageMedia;
  /** Extra class for the layout the stage puts it in. */
  className?: string;
  /**
   * Where the teaching note goes is the card's decision, not the picture's:
   * a two-column stage puts it in the column of words instead.
   */
  showNote?: boolean;
}

export function StageFigure({ media, className, showNote = true }: StageFigureProps) {
  const [open, setOpen] = useState(false);
  const frameRef = useRef<HTMLButtonElement>(null);

  const tone = media.tone ?? 'neutral';

  return (
    <figure className={`figure figure--${tone}${className ? ` ${className}` : ''}`}>
      {/*
        The whole picture opens the full-size view. There is no "Enlarge" chip:
        the artwork is legible in place, so the control is an extra rather than
        an instruction — but it stays a real button, so it is reachable by
        keyboard and announces what it shows.
      */}
      <button
        ref={frameRef}
        type="button"
        className="figure__frame"
        onClick={() => setOpen(true)}
        aria-label={`${media.alt} Select to view this larger.`}
        /* The frame takes the artwork's own shape: with a height from CSS, its
           width follows from this, so the picture fills the frame exactly —
           no bands of empty card beside it — and the box is the right shape
           before the file has even arrived. */
        style={{ aspectRatio: `${media.width} / ${media.height}` }}
      >
        <img
          className="figure__image"
          src={media.src}
          alt=""
          width={media.width}
          height={media.height}
          loading={media.eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={media.eager ? 'high' : 'auto'}
        />
      </button>

      {/*
        Only the full-width layout captions the picture. Beside a column of
        words, both the label and the teaching point live over there, so every
        pixel of the card's height belongs to the artwork.
      */}
      {showNote && (media.badge || media.noteTitle || media.note) && (
        <figcaption className="figure__note">
          {media.badge && <span className="figure__badge">{media.badge}</span>}
          {media.noteTitle && <span className="figure__note-title">{media.noteTitle}</span>}
          {media.note}
        </figcaption>
      )}

      {open && (
        <MediaLightbox
          media={media}
          onClose={() => {
            setOpen(false);
            frameRef.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </figure>
  );
}

/**
 * The frame an illustration will occupy, before the illustration exists.
 *
 * It is the same panel as `StageFigure` — same width, border, radius, surface
 * and shape — holding a quiet label instead of artwork, so the screen is
 * already the right screen. Give the step a `media` entry and the real picture
 * takes this place with nothing else changing.
 *
 * Deliberately inert: there is nothing to enlarge, and nothing for a screen
 * reader to be told about a picture that is not there yet.
 */
export function StagePlaceholder({
  placeholder,
  className,
}: {
  placeholder: MediaPlaceholder;
  className?: string;
}) {
  return (
    <figure className={`figure figure--neutral${className ? ` ${className}` : ''}`} aria-hidden="true">
      <div
        className="figure__frame figure__frame--empty"
        style={{ aspectRatio: `${placeholder.width} / ${placeholder.height}` }}
      >
        <span className="figure__empty">
          <Icon name={placeholder.icon ?? 'image'} size={22} />
          {placeholder.label}
        </span>
      </div>
    </figure>
  );
}

/** Full-size view of one illustration. Escape or the backdrop closes it. */
function MediaLightbox({ media, onClose }: { media: StageMedia; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="lightbox"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="lightbox__inner" role="dialog" aria-modal="true" aria-label={media.alt}>
        <button ref={closeRef} className="lightbox__close" onClick={onClose}>
          <Icon name="cross" size={16} />
          Close
        </button>
        <img className="lightbox__image" src={media.src} alt={media.alt} />
      </div>
    </div>
  );
}
