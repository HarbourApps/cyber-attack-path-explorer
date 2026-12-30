/**
 * The knowledge check — retrieval, not assessment.
 *
 * Five challenges, one per control, in the order the learner met them. Each one
 * asks which control acts at a point on the attack path, then how that control
 * actually helps. A wrong answer explains where that control *does* belong and
 * lets the learner try again: nothing is scored, nothing is locked, and there is
 * no mark at the end.
 *
 * All of it is a pure function of the progress record and the scenario data, so
 * the whole flow can be tested without rendering anything, and answers are
 * matched by option id — never by the position a shuffled list put them in.
 */

import type { QuizChallenge, QuizQuestion } from './types';

/** Where the learner is inside one challenge. */
export type ChallengePhase =
  /** Which control helps here? */
  | 'identify'
  /** How does it help? */
  | 'explain'
  /** Both answered — the closing line is on screen. */
  | 'confirmed';

export interface QuizFeedback {
  tone: 'correct' | 'wrong';
  text: string;
}

export interface QuizProgress {
  /** The challenge on screen. */
  index: number;
  phase: ChallengePhase;
  /** The response to the last answer, or null before one is given. */
  feedback: QuizFeedback | null;
  /** Challenge ids finished, in order. */
  completed: string[];
}

/** Used only if a scenario forgets to explain one of its wrong options. */
const GENERIC_WRONG = 'Not quite — that control acts at a different point. Try again.';

export function beginQuiz(): QuizProgress {
  return { index: 0, phase: 'identify', feedback: null, completed: [] };
}

/** The challenge on screen, or undefined once every one is finished. */
export function currentChallenge(
  progress: QuizProgress,
  challenges: readonly QuizChallenge[],
): QuizChallenge | undefined {
  return challenges[progress.index];
}

/** The question on screen. `confirmed` has none — the closing line is showing. */
export function currentQuestion(
  progress: QuizProgress,
  challenges: readonly QuizChallenge[],
): QuizQuestion | undefined {
  const challenge = currentChallenge(progress, challenges);
  if (!challenge || progress.phase === 'confirmed') return undefined;
  return progress.phase === 'identify' ? challenge.identify : challenge.explain;
}

/**
 * Answers the question on screen.
 *
 * Right: `identify` reveals the follow-up, `explain` completes the challenge.
 * Wrong: the phase does not move, and the feedback says where that control
 * belongs instead. The learner can answer as many times as they like.
 */
export function answer(
  progress: QuizProgress,
  challenges: readonly QuizChallenge[],
  optionId: string,
): QuizProgress {
  const challenge = currentChallenge(progress, challenges);
  const question = currentQuestion(progress, challenges);
  if (!challenge || !question) return progress;

  const option = question.options.find((o) => o.id === optionId);
  if (!option) return progress;

  if (option.id !== question.correctId) {
    return { ...progress, feedback: { tone: 'wrong', text: option.feedback ?? GENERIC_WRONG } };
  }

  if (progress.phase === 'identify') {
    return {
      ...progress,
      phase: 'explain',
      feedback: { tone: 'correct', text: question.correctFeedback },
    };
  }

  return {
    ...progress,
    phase: 'confirmed',
    feedback: { tone: 'correct', text: challenge.completion },
    completed: [...progress.completed, challenge.id],
  };
}

/** Moves on once the closing line has been read. */
export function nextChallenge(
  progress: QuizProgress,
  challenges: readonly QuizChallenge[],
): QuizProgress {
  if (progress.phase !== 'confirmed') return progress;
  return {
    index: Math.min(progress.index + 1, challenges.length),
    phase: 'identify',
    feedback: null,
    completed: progress.completed,
  };
}

export function isComplete(
  progress: QuizProgress,
  challenges: readonly QuizChallenge[],
): boolean {
  return progress.completed.length === challenges.length;
}

/**
 * Fisher–Yates. Answer order is shuffled so the position of the right answer
 * carries no information; the challenge order never is, because it follows the
 * story the learner has just watched.
 */
export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
