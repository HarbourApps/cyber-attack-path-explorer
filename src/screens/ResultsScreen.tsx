/**
 * The closing summary — short on purpose.
 *
 * The original attack next to where it ends up with all five layers, and one
 * action. The two summary illustrations make the contrast visible without
 * giving away the five answers that the knowledge check is about to retrieve.
 */

import { Icon } from '../components/icons/Icon';
import { PlaybackControls } from '../components/ui/PlaybackControls';
import type { Playback } from '../components/ui/usePlayback';
import { useActionFocus } from '../components/ui/useActionFocus';
import type { JourneyState } from '../engine/journey';
import type { Scenario, SummaryStepData } from '../engine/types';

interface ResultsScreenProps {
  scenario: Scenario;
  state: JourneyState;
  playback: Playback;
  onContinue: () => void;
}

export function ResultsScreen({ state, playback, onContinue }: ResultsScreenProps) {
  const step = state.step as SummaryStepData;
  // Narration plays here, so it must not take focus off "Check what you learned".
  const actionRef = useActionFocus(step.id, !step.pacing?.narrationAudio);

  return (
    <div className="screen results">
      <div className="results__head results__head--summary">
        <div>
          <p className="results__eyebrow">Scenario summary</p>
          <h1 className="results__title">{step.heading}</h1>
          <p className="results__subhead">{step.lead}</p>
        </div>
      </div>

      <section className="summary-card" aria-label="Before and after security layers">
        <div className="summary-card__visuals">
          <article className="summary-outcome summary-outcome--bad">
            <header className="summary-outcome__head">
              <div>
                <p className="summary-outcome__step">Before</p>
                <h2>{step.beforeLabel}</h2>
              </div>
              <span className="compare__verdict compare__verdict--bad">Data exposed</span>
            </header>
            <div className="summary-outcome__art">
              <img
                src="./assets/compressed/06-attack-outcome-summary.png"
                alt="The attacker reaches exposed business data after the original incident."
                width={1536}
                height={1024}
              />
            </div>
            <p className="summary-outcome__caption">{step.beforeCaption}</p>
          </article>

          <div className="summary-card__change" aria-hidden="true">
            <Icon name="arrow-right" size={19} />
          </div>

          <article className="summary-outcome summary-outcome--good">
            <header className="summary-outcome__head">
              <div>
                <p className="summary-outcome__step">After</p>
                <h2>{step.afterLabel}</h2>
              </div>
              <span className="compare__verdict compare__verdict--good">Access limited</span>
            </header>
            <div className="summary-outcome__art">
              <img
                src="./assets/compressed/07-layered-defence-summary.png"
                alt="Layered security controls block, detect and limit the attack."
                width={1536}
                height={1024}
              />
            </div>
            <p className="summary-outcome__caption">{step.afterCaption}</p>
          </article>
        </div>

        <aside className="summary-lesson">
          <span className="summary-lesson__icon" aria-hidden="true">
            <Icon name="shield-check" size={18} />
          </span>
          <p>
            <strong>No single security control can stop every cyber attack.</strong> Strong security
            uses layers.
          </p>
        </aside>
      </section>

      <div className="results__close">
        {/* "Scenario complete" belongs on the final screen, after the check. */}
        <p className="results__done">
          <Icon name="check" size={13} />
          Five defence layers in place
        </p>

        <div className="results__actions">
          <button ref={actionRef} className="btn btn--primary" onClick={onContinue}>
            {step.actionLabel}
            <Icon name="arrow-right" size={16} />
          </button>
        </div>
      </div>

      {/* Narration only: the summary is the learner's to move on from. */}
      <div className="stage-controls">
        <PlaybackControls playback={playback} />
      </div>
    </div>
  );
}
