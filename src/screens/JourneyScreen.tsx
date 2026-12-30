/**
 * The journey — one continuous screen for the whole scenario.
 *
 * The path stays put at the top and the card underneath changes: an attack
 * beat, a new layer being introduced, a short transition, the outcome of the
 * original attack, the weakness explanations, or the closing summary.
 *
 * Most stages play themselves. A stage only carries an action when the learner
 * has something to do — add a layer, reflect on the breach, or acknowledge that
 * the scenario has changed route — so the interface never asks for permission
 * to show the next sentence. `resolveStepPacing` decides which is which, from
 * the scenario data.
 *
 * Everything shown here comes from `resolveJourney`, so the story and the rules
 * can never disagree.
 */

import { Fragment } from 'react';

import { AttackPath } from '../components/AttackPath';
import { Icon } from '../components/icons/Icon';
import { LayerTrack } from '../components/LayerTrack';
import { StageFigure, StagePlaceholder } from '../components/StageFigure';
import { PlaybackControls } from '../components/ui/PlaybackControls';
import type { Playback } from '../components/ui/usePlayback';
import { useActionFocus } from '../components/ui/useActionFocus';
import type { JourneyState } from '../engine/journey';
import type { ResolvedPacing } from '../engine/pacing';
import type { Scenario } from '../engine/types';
import { CompletionScreen } from './CompletionScreen';
import { QuizScreen } from './QuizScreen';
import { ResultsScreen } from './ResultsScreen';
import { WhyScreen } from './WhyScreen';

interface JourneyScreenProps {
  scenario: Scenario;
  state: JourneyState;
  pacing: ResolvedPacing;
  playback: Playback;
  onAdvance: () => void;
  /** Steps back one stage. */
  onBack: () => void;
  onRestart: () => void;
  onOpenScenarios: () => void;
}

export function JourneyScreen(props: JourneyScreenProps) {
  const { scenario, state, playback, onAdvance, onBack, onRestart, onOpenScenarios } = props;
  const { step } = state;

  if (step.kind === 'weaknesses') {
    return (
      <WhyScreen
        scenario={scenario}
        step={step}
        playback={playback}
        onBack={onBack}
        onContinue={onAdvance}
      />
    );
  }

  if (step.kind === 'summary') {
    return (
      <ResultsScreen
        scenario={scenario}
        state={state}
        playback={playback}
        onContinue={onAdvance}
      />
    );
  }

  if (step.kind === 'quiz') {
    return (
      <QuizScreen scenario={scenario} step={step} playback={playback} onComplete={onAdvance} />
    );
  }

  if (step.kind === 'completion') {
    return (
      <CompletionScreen
        scenario={scenario}
        state={state}
        onRestart={onRestart}
        onOpenScenarios={onOpenScenarios}
      />
    );
  }

  return <JourneyStage {...props} />;
}

function JourneyStage({
  scenario,
  state,
  pacing,
  playback,
  onAdvance,
  onBack,
}: JourneyScreenProps) {
  const { step, resolved } = state;
  // Replaying a stage remounts the card, so focus has to come back with it.
  const stageKey = `${step.id}:${playback.nonce}`;
  const actionRef = useActionFocus(stageKey, !step.pacing?.narrationAudio);

  const control =
    step.kind === 'defence' ? scenario.controls.find((c) => c.id === step.controlId) : undefined;

  const activeIds = state.activeLayers.map((c) => c.id);
  const stopped = resolved.outcome === 'prevented' || resolved.outcome === 'limited';
  const currentNodeId =
    resolved.targetNodeId ?? (step.kind === 'note' ? step.nodeEffect?.nodeId : undefined);

  const waiting = pacing.mode === 'manual';
  const media = step.media;
  // A stage with a visual gets a wider card: the picture is part of the lesson.
  const mediaClass = media ? ` has-media has-media--${media.layout ?? 'wide'}` : '';
  const sideBySide = media?.layout === 'side';

  /* A stage can carry one concise teaching point, whether or not it also has
     artwork. Existing artwork notes remain the fallback for illustrated stages. */
  const teachingPointTitle = step.teachingPoint?.title ?? media?.noteTitle;
  const teachingPointText = step.teachingPoint?.text ?? media?.note;
  const teachingPoint = (teachingPointTitle || teachingPointText) && (
    <aside className={sideBySide ? 'stage-point' : 'stage-callout'}>
      {!sideBySide && <Icon name="info" size={13} />}
      <span>
        {teachingPointTitle && (
          <span className={sideBySide ? 'stage-point__title' : 'stage-callout__title'}>
            {teachingPointTitle}
          </span>
        )}
        {teachingPointText}
      </span>
    </aside>
  );

  // The only progress figure the learner sees. The attack phase has none: the
  // header stepper already says where they are, and the instruction screen sits
  // before the first layer — counting it as "Layer 1 of 5" would be a lie.
  const progressLabel =
    step.phase === 'layers' && step.kind !== 'exercise'
      ? `Layer ${Math.min(Math.max(state.layersIntroduced, 1), scenario.controls.length)} of ${
          scenario.controls.length
        }`
      : undefined;

  return (
    <div className="screen journey">
      {/* Where the organisation stands: the layers so far, and how far in. */}
      <div className="journey__top">
        <LayerTrack
          controls={scenario.controls}
          activeIds={activeIds}
          justAddedId={activeIds[activeIds.length - 1]}
        />
        {progressLabel && (
          <p className="journey__progress" aria-live="polite">
            {progressLabel}
          </p>
        )}
      </div>

      <div className="journey__path">
        <AttackPath
          scenario={scenario}
          nodeStates={state.nodeStates}
          nodeLabels={state.nodeLabels}
          currentNodeId={currentNodeId}
          dimUnvisited
        />
      </div>

      <div aria-live="polite" className="journey__slot">
        {step.kind === 'exercise' ? (
          /*
           * How the next part works, in the same two-column shape as the
           * illustrated stages — words on the left, the visual on the right.
           * The picture is the only thing missing, so its frame is held open
           * rather than the layout being a different one until it arrives.
           */
          <article
            key={stageKey}
            className="narration has-media has-media--side has-media--right exercise"
          >
            <div className="narration__stage exercise__body">
              <div className="narration__head">
                <h2 className="narration__heading">{step.heading}</h2>
              </div>

              <p className="narration__text">{step.lead}</p>

              <ol className="exercise__flow">
                {step.flow.map((item, i) => (
                  <Fragment key={item.label}>
                    {i > 0 && (
                      <li className="exercise__arrow" aria-hidden="true">
                        <Icon name="arrow-right" size={15} />
                      </li>
                    )}
                    <li className="exercise__step">
                      <span className="exercise__step-icon" aria-hidden="true">
                        <Icon name={item.icon} size={17} />
                      </span>
                      <span className="exercise__step-label">{item.label}</span>
                    </li>
                  </Fragment>
                ))}
              </ol>

              <div className="narration__actions">
                <button ref={actionRef} className="btn btn--primary btn--lg" onClick={onAdvance}>
                  {step.actionLabel}
                  <Icon name="arrow-right" size={17} />
                </button>
              </div>
            </div>

            {/* Content decides which of these exists; the frame is identical. */}
            {media ? (
              <StageFigure media={media} showNote={false} />
            ) : (
              step.mediaPlaceholder && <StagePlaceholder placeholder={step.mediaPlaceholder} />
            )}
          </article>
        ) : step.kind === 'defence' && control ? (
          <article key={stageKey} className={`layer-card${mediaClass}`}>
            {/* Image column first: the incident is the thing being explained. */}
            {sideBySide && media && <StageFigure media={media} showNote={false} />}

            <div className="layer-card__body">
              <div className="layer-card__head">
                <span className="layer-card__icon" aria-hidden="true">
                  <Icon name={control.icon} size={22} />
                </span>
                <div>
                  <span className="layer-card__tag">{step.tag ?? 'New layer'}</span>
                  <h2 className="layer-card__title">{step.title}</h2>
                  <p className="layer-card__function">{control.functionLabel}</p>
                </div>
              </div>

              <p className="layer-card__text">{control.description}</p>

              {sideBySide && teachingPoint}

              <details className="layer-card__more">
                <summary>What this does — and what it does not</summary>
                <div className="layer-card__more-body">
                  <p>{control.detail}</p>
                  <p className="layer-card__limit">
                    <strong>But: </strong>
                    {control.limitation}
                  </p>
                </div>
              </details>

              <div className="narration__actions">
                <button ref={actionRef} className="btn btn--primary btn--lg" onClick={onAdvance}>
                  {step.actionLabel}
                  <Icon name="check" size={17} />
                </button>
              </div>
            </div>

            {!sideBySide && media && <StageFigure media={media} />}
          </article>
        ) : step.kind === 'outcome' ? (
          <article key={stageKey} className="outcome outcome--bad">
            <span className="outcome__icon" aria-hidden="true">
              <Icon name="alert" size={22} />
            </span>
            <h2 className="outcome__title">{step.heading}</h2>
            <p className="outcome__lead">{step.narrative}</p>
            {step.supportingText && <p className="outcome__support">{step.supportingText}</p>}
            <div className="narration__actions">
              <button ref={actionRef} className="btn btn--primary btn--lg" onClick={onAdvance}>
                {step.actionLabel}
                <Icon name="arrow-right" size={17} />
              </button>
            </div>
          </article>
        ) : (
          <article className={`narration${mediaClass}`}>
            {/* Image column first: the incident is the thing being explained. */}
            {sideBySide && media && <StageFigure key={stageKey} media={media} showNote={false} />}

            <div key={`${stageKey}:text`} className="narration__stage">
              {step.tag && (
                <p
                  className={`narration__adapt${
                    step.kind === 'attack' ? ' narration__adapt--replay' : ''
                  }`}
                >
                  <Icon name={step.kind === 'attack' ? 'restart' : 'arrow-right'} size={13} />
                  {step.tag}
                </p>
              )}

              <div className="narration__head">
                {step.kind === 'attack' && step.time && (
                  <span className="narration__time">{step.time}</span>
                )}
                <h2 className="narration__heading">{resolved.heading}</h2>

                {/* What the artwork is, when that needs saying. */}
                {sideBySide && media?.badge && (
                  <span className="stage-badge">{media.badge}</span>
                )}

                {/* When the artwork runs full width the point sits up here,
                    where it costs no height the picture could have used. */}
                {!sideBySide && teachingPoint}
              </div>

              <p className="narration__text">{resolved.narrative}</p>

              {stopped && resolved.successNote && (
                <p className="narration__win">
                  <Icon name="shield-check" size={15} />
                  {resolved.successNote}
                </p>
              )}

              {resolved.caveat && (
                <p className="narration__caveat">
                  <Icon name="info" size={14} />
                  {resolved.caveat}
                </p>
              )}

              {sideBySide ? teachingPoint : media && <StageFigure media={media} showNote={false} />}
            </div>

            {/* Only a stage the learner has to acknowledge carries a button. */}
            {waiting && (
              <div className="narration__actions">
                <button ref={actionRef} className="btn btn--primary" onClick={onAdvance}>
                  {(step.kind === 'note' && step.actionLabel) || 'Continue'}
                  <Icon name="arrow-right" size={16} />
                </button>
              </div>
            )}
          </article>
        )}
      </div>

      {/*
        The transport sits under the story, where the learner's attention
        already is once a stage has been read — and clear of the attack path,
        which is a diagram rather than something to press.
      */}
      <div className="stage-controls">
        {/* How much of the current stage is left — a line, not a media player. */}
        <div className="stage-line" aria-hidden="true">
          {playback.durationMs !== null && (
            <span
              key={stageKey}
              className="stage-line__fill"
              style={{
                animationDuration: `${playback.durationMs}ms`,
                animationPlayState: playback.paused ? 'paused' : 'running',
              }}
            />
          )}
        </div>

        <PlaybackControls
          playback={playback}
          onBack={onBack}
          onForward={onAdvance}
          canGoBack={state.index > 0}
          canGoForward={state.index < state.total - 1}
        />
      </div>
    </div>
  );
}
