/**
 * Module 02, run two, stage four — RECOVER.
 *
 * "Restore the backup" is not a plan. Services depend on each other, and the
 * order they come back in decides who is affected for how long.
 *
 * The learner discovers that order one decision at a time rather than sorting
 * six things at once. Reaching for a service whose dependencies are not back is
 * not a wrong answer to be marked: the attempt is refused, the dependency chain
 * is drawn, and the learner chooses again straight away. The only cost is the
 * thinking time, which is exactly what it costs on the day.
 *
 * The mechanic is stated before the first choice rather than discovered. A
 * learner working out the rules of the exercise is not learning about recovery.
 */

import { useEffect, useState } from 'react';

import { Icon } from '../../components/icons/Icon';
import { StageFrame, TeachingNote } from './components';
import { RECOVERY_SERVICES } from './content.ts';
import {
  completeRecovery,
  dependencyChain,
  nextRecoveryPrompt,
  recoveryOrderNotes,
  RECOVERY_CONTEXT_NOTE,
  RECOVERY_LESSON,
  RECOVERY_MECHANIC,
  RECOVERY_RESPONSES,
  type RecoveryOption,
} from './run2.ts';

interface RecoveryBoardProps {
  /** Called once the sequence is complete, enabling the resolution state. */
  onGateCleared: () => void;
  canContinue: boolean;
  onContinue: () => void;
  /** The order so far, held on the module so a replay clears it. */
  order: string[];
  onChange: (order: string[], missteps: number) => void;
  missteps: number;
}

interface Refusal {
  id: string;
  label: string;
  missing: string[];
}

export function RecoveryBoard({
  onGateCleared,
  canContinue,
  onContinue,
  order,
  onChange,
  missteps,
}: RecoveryBoardProps) {
  /* The last thing the learner was told — a refusal, or a service going back. */
  const [refused, setRefused] = useState<Refusal | null>(null);
  const [accepted, setAccepted] = useState<{ id: string; best: boolean; foundation: boolean } | null>(
    null,
  );
  /*
   * Which services had to be put back in order, for the summary at the end.
   * Names rather than a count: "Finance needed shared file storage first" is a
   * dependency the learner can carry away, where "1 correction" is a score.
   */
  const [corrections, setCorrections] = useState<Refusal[]>([]);

  const prompt = nextRecoveryPrompt(order);
  const finished = prompt === null;

  useEffect(() => {
    if (finished) onGateCleared();
  }, [finished, onGateCleared]);

  /* Once there is nothing meaningful left to decide, the rest follows. */
  useEffect(() => {
    if (!finished) return;
    const full = completeRecovery(order);
    if (full.length !== order.length) onChange(full, missteps);
  }, [finished, order, missteps, onChange]);

  const choose = (option: RecoveryOption) => {
    if (option.state === 'blocked') {
      const refusal = { id: option.id, label: option.label, missing: option.missing };
      setAccepted(null);
      setRefused(refusal);
      setCorrections((all) => (all.some((c) => c.id === option.id) ? all : [...all, refusal]));
      onChange(order, missteps + 1);
      return;
    }
    setRefused(null);
    setAccepted({ id: option.id, best: option.best, foundation: order.length === 0 });
    onChange([...order, option.id], missteps);
  };

  const chain = order.map((id) => RECOVERY_SERVICES.find((s) => s.id === id)!);
  const labelOf = (id: string) => RECOVERY_SERVICES.find((s) => s.id === id)!.label;
  const response = refused
    ? RECOVERY_RESPONSES.blocked(refused.label, refused.missing)
    : accepted
      ? accepted.best
        ? RECOVERY_RESPONSES.best(labelOf(accepted.id), accepted.foundation)
        : RECOVERY_RESPONSES.alternative(labelOf(accepted.id))
      : null;

  /* Where the learner's own order differed from what the priorities pointed at. */
  const orderNotes = finished ? recoveryOrderNotes(order) : [];

  return (
    <StageFrame
      eyebrow="Recover · one dependency at a time"
      title={finished ? 'Meadowbank is coming back' : 'Recovery can begin'}
      lead={
        finished
          ? 'Every service is back. Here is the order you restored them in.'
          : `The backups are intact and the recovery environment is clean. ${RECOVERY_MECHANIC}`
      }
      action={
        finished
          ? { label: 'Continue →', onClick: onContinue, disabled: !canContinue }
          : undefined
      }
      hint={
        finished
          ? canContinue
            ? undefined
            : 'Listen to the recovery explanation before continuing.'
          : 'Choose the next service to restore.'
      }
      wide
    >
      {/* The chain so far — the thing being built, not a score. */}
      <ol className="m2-chain" aria-label="Restored so far">
        {chain.length === 0 && <li className="m2-chain__empty">Nothing restored yet</li>}
        {chain.map((service, i) => (
          <li className="m2-chain__link" key={service.id}>
            {i > 0 && (
              <span className="m2-chain__arrow" aria-hidden="true">
                →
              </span>
            )}
            <span className="m2-chain__node">
              <Icon name={service.icon} size={14} />
              {service.label}
            </span>
          </li>
        ))}
      </ol>

      {prompt && (
        <fieldset className="m2-choices">
          <legend className="m2-choices__legend">{prompt.prompt}</legend>
          <ul className="m2-recovery-options">
            {prompt.options.map((option) => {
              const service = RECOVERY_SERVICES.find((s) => s.id === option.id)!;
              return (
                <li key={option.id}>
                  <button type="button" className="m2-recovery-option" onClick={() => choose(option)}>
                    <span className="m2-recovery-option__icon" aria-hidden="true">
                      <Icon name={service.icon} size={16} />
                    </span>
                    <span className="m2-recovery-option__label">{service.label}</span>
                    <span className="m2-recovery-option__stake">{service.stake}</span>
                    <span className="m2-recovery-option__cta">
                      Restore this
                      <Icon name="arrow-right" size={12} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}

      {response && !finished && (
        <div
          className={`m2-response m2-response--${refused ? 'blocked' : accepted?.best ? 'strong' : 'reasonable'}`}
          aria-live="polite"
        >
          <p className="m2-response__heading">
            <Icon name={refused ? 'lock' : accepted?.best ? 'shield-check' : 'sliders'} size={14} />
            {response.heading}
          </p>
          <p className="m2-response__detail">{response.detail}</p>
          {/* The chain itself, drawn rather than described. */}
          {refused && <DependencyChain id={refused.id} restored={order} />}
        </div>
      )}

      {finished && (
        <div className="m2-recap">
          <p className="m2-recap__title">
            <Icon name="network" size={14} />
            How your recovery went
          </p>
          {/*
            The chain above already shows the order, so this says only what the
            order *meant*: which dependencies had to be corrected, and where the
            sequence left somebody waiting longer than it needed to.
          */}
          <ul className="m2-recap__list">
            {corrections.map((correction) => (
              <li key={correction.id}>
                {correction.label} had to wait for {correction.missing.join(' and ')}, so it came
                back later in the sequence than you first reached for it.
              </li>
            ))}
            {corrections.length === 0 && missteps > 0 && (
              <li>
                A service was reached for before what it depended on, and came back later in the
                sequence instead.
              </li>
            )}
            {orderNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
            {corrections.length === 0 && missteps === 0 && orderNotes.length === 0 && (
              <li>
                Every dependency was already in place when you reached for it, and nothing came back
                later than Meadowbank’s own priorities would have put it.
              </li>
            )}
          </ul>
          <p className="m2-recap__note">{RECOVERY_CONTEXT_NOTE}</p>
        </div>
      )}

      {finished && <TeachingNote icon="network">{RECOVERY_LESSON}</TeachingNote>}
    </StageFrame>
  );
}

/**
 * `Identity & access → Shared file storage → Finance`.
 *
 * The whole chain, not only the missing link, with what is already back marked
 * as such — so the refusal reads as a map rather than as a refusal.
 */
function DependencyChain({ id, restored }: { id: string; restored: string[] }) {
  const chain = dependencyChain(id);

  return (
    <p className="m2-response__dependency">
      {chain.map((node, i) => (
        <span key={node.id}>
          {i > 0 && <span aria-hidden="true"> → </span>}
          <span className={restored.includes(node.id) ? 'is-back' : undefined}>{node.label}</span>
        </span>
      ))}
    </p>
  );
}
