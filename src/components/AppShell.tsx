/**
 * The chrome every screen sits inside: brand, progress stepper, footer and the
 * "about this simulation" note.
 *
 * The module library and both modules render through here, so the header does
 * not change shape as the learner moves between them — only the steps on the
 * right, and whether the brand is a link back to the library.
 */

import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import { DISCLAIMER } from '../content/scenarios';
import { Icon } from './icons/Icon';
import { Modal } from './ui/Modal';

export interface ShellStep {
  id: string;
  label: string;
}

interface AppShellProps {
  /** The module's own progress indicator. Omitted on the library itself. */
  steps?: ShellStep[];
  /** Which of `steps` the learner is on. Earlier steps render as done. */
  activeStepId?: string;
  /** Supplied inside a module: makes the brand a route back to the library. */
  onHome?: () => void;
  /**
   * Told when the shell's own overlay opens or closes, so a module that plays
   * itself can pause while the learner is reading something else.
   */
  onOverlayChange?: (open: boolean) => void;
  /**
   * Change this whenever a new screen arrives and the reader should start at
   * the top of it. Without it, a long screen inherits the previous screen's
   * scroll position and opens part-way down itself.
   */
  scrollKey?: string | number;
  children: ReactNode;
}

export function AppShell({
  steps,
  activeStepId,
  onHome,
  onOverlayChange,
  scrollKey,
  children,
}: AppShellProps) {
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  /*
   * Both scrollers, because which one is live depends on the viewport: on a
   * roomy desktop window the shell is fixed and `main` scrolls inside it, and
   * on anything shorter or narrower the shell falls back to ordinary page flow
   * and the window scrolls instead.
   *
   * Layout effect, so the new screen is painted at the top rather than being
   * painted low and then jumping.
   */
  useLayoutEffect(() => {
    if (scrollKey === undefined) return;
    mainRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [scrollKey]);

  const setDisclaimer = (open: boolean) => {
    setShowDisclaimer(open);
    onOverlayChange?.(open);
  };
  const activeIndex = steps && activeStepId ? steps.findIndex((s) => s.id === activeStepId) : -1;

  const brandContent = (
    <>
      <span className="brand__mark" aria-hidden="true">
        <Icon name="shield-check" size={17} />
      </span>
      <span className="brand__name">Attack Path Explorer</span>
    </>
  );

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <header className="app-header">
        {onHome ? (
          <button className="brand" onClick={onHome} aria-label="Back to the module library">
            {brandContent}
          </button>
        ) : (
          <span className="brand brand--static">{brandContent}</span>
        )}

        <div className="app-header__end">
          {steps && steps.length > 0 && (
            <nav className="stepper" aria-label="Progress">
              {steps.map((item, i) => {
                const status = i === activeIndex ? 'current' : i < activeIndex ? 'done' : 'todo';
                return (
                  <Fragment key={item.id}>
                    {i > 0 && <span className="stepper__sep" aria-hidden="true" />}
                    <span
                      className={`stepper__item stepper__item--${status}`}
                      aria-current={status === 'current' ? 'step' : undefined}
                    >
                      {item.label}
                    </span>
                  </Fragment>
                );
              })}
            </nav>
          )}

          {onHome && (
            <button className="header-home" onClick={onHome}>
              <Icon name="sliders" size={14} />
              <span className="header-home__label">Modules</span>
            </button>
          )}
        </div>
      </header>

      <main className="app-main" id="main" ref={mainRef}>
        {children}
      </main>

      <footer className="app-footer">
        <span>Fictional training scenario based on real cyber-security principles.</span>
        <button
          className="footer-info"
          onClick={() => setDisclaimer(true)}
          aria-label="About this simulation"
        >
          <Icon name="info" size={14} />
        </button>
      </footer>

      {showDisclaimer && (
        <Modal title="About this simulation" onClose={() => setDisclaimer(false)}>
          <p style={{ lineHeight: 1.65, color: 'var(--ink-muted)' }}>{DISCLAIMER}</p>
        </Modal>
      )}
    </div>
  );
}
