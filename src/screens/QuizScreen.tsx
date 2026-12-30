/**
 * The knowledge check.
 *
 * One challenge at a time, on the same attack path the learner has been
 * watching all along: the situation is put back on the diagram, the stage in
 * question glows, and everything else fades. Which control helps here — and then,
 * how does it help.
 *
 * The screen holds no answers of its own. Everything asked, and every reply to
 * a wrong choice, comes from the scenario's `knowledgeCheck` data, and the flow
 * itself lives in `engine/quiz.ts`. This file only draws it.
 */

import { useEffect, useMemo, useRef, useState } from 'react';

import { AttackPath } from '../components/AttackPath';
import { Icon } from '../components/icons/Icon';
import { PlaybackControls } from '../components/ui/PlaybackControls';
import type { Playback } from '../components/ui/usePlayback';
import {
  answer,
  beginQuiz,
  currentQuestion,
  isComplete,
  shuffle,
} from '../engine/quiz';
import type { NodeState, QuizStepData, Scenario } from '../engine/types';

interface QuizScreenProps {
  scenario: Scenario;
  step: QuizStepData;
  /**
   * The one narration controller. The whole check is a single journey stage, so
   * the introduction plays once on arrival and never again between challenges.
   */
  playback: Playback;
  /** Called once every challenge is complete. */
  onComplete: () => void;
}

export function QuizScreen({ scenario, step, playback, onComplete }: QuizScreenProps) {
  const challenges = scenario.knowledgeCheck;
  const [progress, setProgress] = useState(beginQuiz);

  const challenge = challenges[Math.min(progress.index, challenges.length - 1)];
  const question = currentQuestion(progress, challenges);
  const control = scenario.controls.find((c) => c.id === challenge.controlId);
  const questionRef = useRef<HTMLHeadingElement>(null);

  /*
   * Answer order is shuffled per question, so the position of the right answer
   * never becomes the thing being learned. `question` is a stable object out of
   * the scenario data, so this re-shuffles when the question changes and not
   * when the learner answers — the list must not move under somebody who has
   * just chosen wrongly and is reading the reply.
   */
  const options = useMemo(() => (question ? shuffle(question.options) : []), [question]);

  /* The path as this situation stands. Anything not named stays untouched. */
  const path = useMemo(() => {
    const states: Record<string, NodeState> = {};
    const labels: Record<string, string> = {};
    for (const node of scenario.nodes) states[node.id] = 'neutral';
    for (const entry of challenge.path ?? []) {
      states[entry.nodeId] = entry.state;
      labels[entry.nodeId] = entry.label;
    }
    return { states, labels };
  }, [challenge, scenario.nodes]);

  /*
   * Focus follows the question. Without this, answering unmounts the button
   * that had focus and a keyboard learner is dropped back to the top of the
   * document between every question.
   */
  useEffect(() => {
    questionRef.current?.focus({ preventScroll: true });
  }, [challenge.id, progress.phase]);

  const feedback = progress.feedback;
  const position = Math.min(progress.index + 1, challenges.length);
  const quizComplete = isComplete(progress, challenges);
  const atLastChallenge = progress.index === challenges.length - 1;
  const canGoBack = progress.index > 0;
  const canGoForward =
    progress.index < challenges.length - 1 && progress.completed.includes(challenge.id);

  const moveToChallenge = (targetIndex: number) => {
    const boundedIndex = Math.max(0, Math.min(targetIndex, challenges.length - 1));

    setProgress((current) => {
      const target = challenges[boundedIndex];
      const completed = current.completed.includes(target.id);

      return {
        index: boundedIndex,
        phase: completed ? 'confirmed' : 'identify',
        feedback: completed ? { tone: 'correct', text: target.completion } : null,
        completed: current.completed,
      };
    });
  };

  const advance = () => {
    if (progress.phase !== 'confirmed') return;
    if (atLastChallenge && quizComplete) onComplete();
    else moveToChallenge(progress.index + 1);
  };

  return (
    <div className={`screen quiz quiz--${progress.phase}`}>
      <div className="quiz__top">
        <div>
          <p className="quiz__eyebrow">Knowledge check</p>
          <h1 className="quiz__title">{step.heading}</h1>
          <p className="quiz__lead">{step.lead}</p>
        </div>

        <div className="quiz__progress">
          <p className="quiz__count" aria-live="polite">
            Challenge {position} of {challenges.length}
          </p>
          <ol className="quiz__dots" aria-hidden="true">
            {challenges.map((item, i) => (
              <li
                key={item.id}
                className={`quiz__dot${
                  progress.completed.includes(item.id)
                    ? ' quiz__dot--done'
                    : i === progress.index
                      ? ' quiz__dot--current'
                      : ''
                }`}
              />
            ))}
          </ol>
          <div className="quiz__nav" role="group" aria-label="Assessment page navigation">
            <button
              type="button"
              className="quiz__nav-btn"
              aria-label="Previous assessment page"
              onClick={() => moveToChallenge(progress.index - 1)}
              disabled={!canGoBack}
            >
              <Icon name="step-back" size={12} />
              Previous
            </button>
            <button
              type="button"
              className="quiz__nav-btn"
              aria-label="Next assessment page"
              onClick={() => moveToChallenge(progress.index + 1)}
              disabled={!canGoForward}
            >
              Next
              <Icon name="step-forward" size={12} />
            </button>
          </div>
        </div>
      </div>

      <div className="quiz__path">
        <AttackPath
          scenario={scenario}
          nodeStates={path.states}
          nodeLabels={path.labels}
          currentNodeId={challenge.focusNodeId}
          dimUnvisited
        />
      </div>

      <section className="quiz__card">
        <div className="quiz__card-head">
          <span className="quiz__card-icon" aria-hidden="true">
            <Icon name={control?.icon ?? 'shield'} size={20} />
          </span>
          <div>
            <p className="quiz__step-label">
              {progress.phase === 'identify'
                ? 'Choose the control'
                : progress.phase === 'explain'
                  ? 'Explain the effect'
                  : 'Challenge complete'}
            </p>
            <p className="quiz__situation">{challenge.situation}</p>
            <h2 className="quiz__question" tabIndex={-1} ref={questionRef}>
              {question ? question.prompt : (control?.name ?? challenge.id)}
            </h2>
          </div>
        </div>

        {question && (
          <ul className="quiz__options">
            {options.map((option, optionIndex) => (
              <li key={option.id}>
                <button
                  type="button"
                  className="quiz__option"
                  onClick={() => setProgress((p) => answer(p, challenges, option.id))}
                >
                  <span className="quiz__option-key" aria-hidden="true">
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span className="quiz__option-copy">
                    <span>{option.label}</span>
                    {option.note && <span className="quiz__option-note">{option.note}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {/*
          Reserved height, so answering does not make the card jump. The reply
          is always written out — the colour of the border is never the only
          thing saying whether the answer was right.
        */}
        <div className="quiz__feedback" role="status" aria-live="polite">
          {feedback && progress.phase !== 'confirmed' && (
            <p
              key={feedback.text}
              className={`quiz__reply quiz__reply--${
                feedback.tone === 'correct' ? 'right' : 'wrong'
              }`}
            >
              <Icon name={feedback.tone === 'correct' ? 'check' : 'info'} size={14} />
              <span>
                <span className="quiz__verdict">
                  {feedback.tone === 'correct' ? 'Correct' : 'Not quite'}
                </span>
                {feedback.text}
              </span>
            </p>
          )}

          {feedback && progress.phase === 'confirmed' && (
            <div className="quiz__completion">
              <span className="quiz__completion-icon" aria-hidden="true">
                <Icon name="shield-check" size={19} />
              </span>
              <div className="quiz__completion-copy">
                <strong>Challenge complete</strong>
                <p>{feedback.text}</p>
              </div>
              <button type="button" className="btn btn--primary btn--sm" onClick={advance}>
                {atLastChallenge && quizComplete ? 'Finish check' : 'Next challenge'}
                <Icon name="arrow-right" size={15} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/*
        Narration only. The questions are answered at the learner's own pace,
        so there is no stage to step over — just the introduction to pause,
        hear again, silence or speed up.
      */}
      <div className="stage-controls">
        <PlaybackControls playback={playback} />
      </div>
    </div>
  );
}
