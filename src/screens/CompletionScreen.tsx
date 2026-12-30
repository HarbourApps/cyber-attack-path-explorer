/**
 * The final screen, reached only once all five challenges are done.
 *
 * The chain — Filter → Recognise → Protect → Detect → Limit — is built from
 * `summariseLayers`, so it still names only the controls that actually changed an
 * outcome in the run the learner just watched. There is no mark, no percentage
 * and no score: what the learner walks away with is the shape of the defence
 * they rebuilt.
 */

import { Icon } from '../components/icons/Icon';
import { useActionFocus } from '../components/ui/useActionFocus';
import type { JourneyState } from '../engine/journey';
import { summariseLayers } from '../engine/journey';
import type { CompletionStepData, Scenario } from '../engine/types';

interface CompletionScreenProps {
  scenario: Scenario;
  state: JourneyState;
  onRestart: () => void;
  onOpenScenarios: () => void;
}

const cardCopy: Record<string, { name: string; description: string; accent: string }> = {
  'email-filtering': {
    name: 'Email filtering',
    description: 'Blocks many suspicious messages',
    accent: 'filter',
  },
  'awareness-training': {
    name: 'Security awareness',
    description: 'People spot and report suspicious activity',
    accent: 'recognise',
  },
  mfa: {
    name: 'Multi-factor authentication',
    description: 'Adds another barrier to sign-ins',
    accent: 'protect',
  },
  'login-monitoring': {
    name: 'Login monitoring',
    description: 'Alerts the organisation to suspicious activity',
    accent: 'detect',
  },
  'least-privilege': {
    name: 'Limit file access',
    description: 'Limits the damage if access occurs',
    accent: 'limit',
  },
};

export function CompletionScreen({
  scenario,
  state,
  onRestart,
  onOpenScenarios,
}: CompletionScreenProps) {
  const step = state.step as CompletionStepData;
  const layers = summariseLayers(state);
  const lifecycle = [...scenario.modelShown, ...scenario.modelNotShown];
  const actionRef = useActionFocus(step.id);

  return (
    <div className="screen done">
      <div className="done__head">
        <span className="done__mark" aria-hidden="true">
          <Icon name="trophy" size={20} />
        </span>
        <div>
          <h1 className="done__title">{step.heading}</h1>
          <p className="done__lead">{step.lead}</p>
        </div>
      </div>

      <ol className="chain" aria-label="The five defence layers">
        {layers.map((row) => {
          const copy = cardCopy[row.control.id];

          return (
            <li className={`chain__link chain__link--${copy.accent}`} key={row.control.id}>
              <span className="chain__icon" aria-hidden="true">
                <Icon name={row.control.icon} size={16} />
              </span>
              <span className="chain__word">{row.control.functionWord}</span>
              <span className="chain__name">{copy.name}</span>
              <span className="chain__description">{copy.description}</span>
            </li>
          );
        })}
      </ol>

      <section className="final">
        <div className="final__heading">
          <span className="final__icon" aria-hidden="true">
            <Icon name="shield-check" size={19} />
          </span>
          <div>
            <h2>Layered security matters</h2>
            <p>{scenario.finalMessage}</p>
          </div>
        </div>

        <div className="final__model" aria-label="Cyber-resilience lifecycle">
          <span className="final__model-label">Cyber-resilience lifecycle</span>
          <div className="final__model-flow">
            {lifecycle.map((part, index) => (
              <span key={part}>
                {index > 0 && <span className="final__arrow">→</span>}
                <span
                  className={`final__stage${
                    scenario.modelShown.includes(part) ? ' final__stage--shown' : ''
                  }`}
                >
                  {part}
                </span>
              </span>
            ))}
          </div>
          <p className="final__model-note">
            This introductory scenario demonstrated mainly:{' '}
            <strong>{scenario.modelShown.join(' → ')}</strong>
          </p>
        </div>
      </section>

      <div className="results__close">
        <p className="results__done">
          <Icon name="check" size={13} />
          Scenario complete
        </p>

        <div className="results__actions">
          <button className="btn btn--secondary btn--sm" onClick={onOpenScenarios}>
            Try another scenario
          </button>
          <button ref={actionRef} className="btn btn--primary btn--sm" onClick={onRestart}>
            <Icon name="restart" size={15} />
            Start again
          </button>
        </div>
      </div>
    </div>
  );
}
