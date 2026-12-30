/**
 * Knowledge-check tests.
 *
 * Two things are being protected here. The flow — five challenges in the order
 * the learner met the layers, two questions each, a wrong answer that explains
 * and lets them try again, no score anywhere — and the teaching itself: the
 * right answers must not overstate what a control does, and the tempting
 * overstatements must stay on the list as wrong answers with a reply that says
 * why.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { harbourAccountancy as scenario } from '../src/content/scenarios/harbourAccountancy.ts';
import {
  answer,
  beginQuiz,
  currentChallenge,
  currentQuestion,
  isComplete,
  nextChallenge,
  shuffle,
} from '../src/engine/quiz.ts';
import type { QuizProgress } from '../src/engine/quiz.ts';
import type { QuizChallenge } from '../src/engine/types.ts';

const challenges = scenario.knowledgeCheck;
const find = (id: string) => challenges.find((c) => c.id === id)!;

/** Answers the challenge on screen correctly, both questions. */
function solve(progress: QuizProgress): QuizProgress {
  const challenge = currentChallenge(progress, challenges)!;
  const afterIdentify = answer(progress, challenges, challenge.identify.correctId);
  return answer(afterIdentify, challenges, challenge.explain.correctId);
}

describe('challenge progression', () => {
  it('starts on filtering, in the order the layers were met', () => {
    assert.deepEqual(
      challenges.map((c) => c.controlId),
      scenario.controls.map((c) => c.id),
    );
    assert.equal(currentChallenge(beginQuiz(), challenges)!.id, 'check-filtering');
  });

  it('moves through all five and finishes on the fifth', () => {
    let progress = beginQuiz();
    const visited: string[] = [];

    for (let i = 0; i < challenges.length; i++) {
      visited.push(currentChallenge(progress, challenges)!.id);
      progress = nextChallenge(solve(progress), challenges);
    }

    assert.deepEqual(visited, challenges.map((c) => c.id));
    assert.ok(isComplete(progress, challenges));
  });

  it('counts challenges, never questions', () => {
    let progress = beginQuiz();
    assert.equal(progress.index + 1, 1);

    // Both questions of challenge one — the counter must not move on the first.
    const challenge = currentChallenge(progress, challenges)!;
    progress = answer(progress, challenges, challenge.identify.correctId);
    assert.equal(progress.index + 1, 1);

    progress = nextChallenge(answer(progress, challenges, challenge.explain.correctId), challenges);
    assert.equal(progress.index + 1, 2);
  });

  it('is not complete until every challenge is done', () => {
    let progress = beginQuiz();
    for (let i = 0; i < challenges.length - 1; i++) {
      progress = nextChallenge(solve(progress), challenges);
      assert.equal(isComplete(progress, challenges), false, `after ${i + 1}`);
    }
    assert.ok(isComplete(nextChallenge(solve(progress), challenges), challenges));
  });
});

describe('answering', () => {
  it('reveals the follow-up only once the layer is identified', () => {
    const start = beginQuiz();
    assert.equal(currentQuestion(start, challenges), find('check-filtering').identify);

    const after = answer(start, challenges, 'email-filtering');
    assert.equal(after.phase, 'explain');
    assert.equal(currentQuestion(after, challenges), find('check-filtering').explain);
    assert.equal(after.feedback?.tone, 'correct');
  });

  it('completes the challenge when the explanation is right', () => {
    const done = solve(beginQuiz());
    assert.equal(done.phase, 'confirmed');
    assert.deepEqual(done.completed, ['check-filtering']);
    assert.equal(done.feedback?.text, find('check-filtering').completion);
  });

  it('does not move on, or punish, when the answer is wrong', () => {
    const start = beginQuiz();
    const wrong = answer(start, challenges, 'mfa');

    assert.equal(wrong.phase, 'identify');
    assert.equal(wrong.index, 0);
    assert.deepEqual(wrong.completed, []);
    assert.equal(wrong.feedback?.tone, 'wrong');
    assert.match(wrong.feedback!.text, /sign in/i);

    // …and the learner simply answers again.
    const retry = answer(wrong, challenges, 'email-filtering');
    assert.equal(retry.phase, 'explain');
  });

  it('explains where the wrong control belongs instead of saying "incorrect"', () => {
    for (const challenge of challenges) {
      for (const question of [challenge.identify, challenge.explain]) {
        for (const option of question.options) {
          if (option.id === question.correctId) continue;
          assert.ok(option.feedback, `${challenge.id}: ${option.id} has no feedback`);
          assert.ok(
            option.feedback!.length > 40,
            `${challenge.id}: ${option.id} feedback is too thin to teach anything`,
          );
        }
      }
    }
  });

  it('ignores an option that is not on the question', () => {
    const start = beginQuiz();
    assert.deepEqual(answer(start, challenges, 'not-an-option'), start);
  });

  it('accepts no further answers once the challenge is confirmed', () => {
    const done = solve(beginQuiz());
    assert.deepEqual(answer(done, challenges, 'mfa'), done);
  });
});

describe('answer order', () => {
  it('moves the options around', () => {
    const options = find('check-filtering').identify.options;
    let rotated = 0;
    // A shuffle that never changes anything would be a broken shuffle.
    for (let seed = 0; seed < 20; seed++) {
      let n = seed + 1;
      const rng = () => ((n = (n * 1103515245 + 12345) % 2147483648) / 2147483648);
      const shuffled = shuffle(options, rng);
      assert.equal(shuffled.length, options.length);
      assert.deepEqual(new Set(shuffled.map((o) => o.id)), new Set(options.map((o) => o.id)));
      if (shuffled.map((o) => o.id).join() !== options.map((o) => o.id).join()) rotated++;
    }
    assert.ok(rotated > 0, 'shuffle never changed the order');
  });

  it('does not decide correctness by position', () => {
    for (const challenge of challenges) {
      for (const question of [challenge.identify, challenge.explain]) {
        const correct = question.options.filter((o) => o.id === question.correctId);
        assert.equal(correct.length, 1, `${challenge.id} must have exactly one answer`);
      }
    }

    // Whatever order the list is in, the answer is still matched by id.
    const reversedFirst = [...find('check-filtering').identify.options].reverse();
    assert.equal(reversedFirst.at(-1)!.id !== 'email-filtering', true);
    assert.equal(answer(beginQuiz(), challenges, 'email-filtering').phase, 'explain');
  });
});

describe('what the answers teach', () => {
  const correctOption = (challenge: QuizChallenge, which: 'identify' | 'explain') => {
    const question = challenge[which];
    return question.options.find((o) => o.id === question.correctId)!;
  };

  it('monitoring detects — it does not automatically prevent', () => {
    const challenge = find('check-monitoring');
    const right = correctOption(challenge, 'explain');
    assert.match(right.label, /alert/i);
    assert.match(right.label, /investigate and respond/i);
    assert.doesNotMatch(right.label, /prevent|block/i);

    const tempting = challenge.explain.options.find((o) => o.id === 'prevents-all')!;
    assert.match(tempting.label, /prevents every unusual sign-in/i);
    assert.match(tempting.feedback!, /detective control/i);
    assert.match(tempting.feedback!, /does not necessarily stop the access/i);

    assert.match(challenge.completion, /Detection is not prevention/i);
  });

  it('MFA does not claim to stop a password being exposed', () => {
    const challenge = find('check-mfa');
    assert.match(correctOption(challenge, 'explain').label, /another verification step/i);

    const overstated = challenge.explain.options.find((o) => o.id === 'never-stolen')!;
    assert.match(overstated.feedback!, /does not stop a password being exposed/i);
    assert.match(challenge.completion, /does not prevent every way a password might become exposed/i);
  });

  it('awareness never claims perfect human protection', () => {
    const challenge = find('check-awareness');
    assert.match(correctOption(challenge, 'explain').label, /improves the chance/i);

    const guarantee = challenge.explain.options.find((o) => o.id === 'guarantees')!;
    assert.match(guarantee.label, /guarantees/i);
    assert.match(guarantee.feedback!, /No control guarantees/i);
    assert.match(challenge.completion, /does not provide perfect protection/i);
  });

  it('least privilege limits the damage rather than preventing the compromise', () => {
    const challenge = find('check-least-privilege');
    assert.match(correctOption(challenge, 'explain').label, /only to the information their role/i);

    const overstated = challenge.explain.options.find((o) => o.id === 'prevents-compromise')!;
    assert.match(overstated.feedback!, /does not prevent the compromise/i);
    assert.match(challenge.completion, /even if an account is compromised/i);
  });

  it('carries no score, mark, percentage or pass mark anywhere', () => {
    const text = JSON.stringify(challenges) + JSON.stringify(scenario.journey.slice(-3));
    assert.doesNotMatch(text, /\d+\s?%|\bXP\b|\b\d\s*(out of|\/)\s*\d\b/i);
    assert.doesNotMatch(text, /\bscore\b|\bgrade\b|pass mark|you (passed|failed)|well done/i);
  });
});

describe('challenge data integrity', () => {
  it('has one challenge per control, pointing at a real control', () => {
    const controlIds = new Set(scenario.controls.map((c) => c.id));
    assert.equal(challenges.length, scenario.controls.length);
    for (const challenge of challenges) {
      assert.ok(controlIds.has(challenge.controlId), `${challenge.id} control`);
    }
  });

  it('puts every situation on a real part of the attack path', () => {
    const nodeIds = new Set(scenario.nodes.map((n) => n.id));
    for (const challenge of challenges) {
      assert.ok(nodeIds.has(challenge.focusNodeId), `${challenge.id} focus`);
      for (const entry of challenge.path ?? []) {
        assert.ok(nodeIds.has(entry.nodeId), `${challenge.id} path ${entry.nodeId}`);
        assert.ok(entry.label.length > 0, `${challenge.id} path label`);
      }
    }
  });

  it('offers four distinct options per question, and a situation to judge', () => {
    for (const challenge of challenges) {
      assert.ok(challenge.situation.length > 0, `${challenge.id} situation`);
      assert.ok(challenge.completion.length > 0, `${challenge.id} completion`);
      for (const question of [challenge.identify, challenge.explain]) {
        assert.equal(question.options.length, 4, `${challenge.id} option count`);
        assert.equal(
          new Set(question.options.map((o) => o.id)).size,
          4,
          `${challenge.id} duplicate option ids`,
        );
        assert.ok(question.prompt.length > 0, `${challenge.id} prompt`);
        assert.ok(question.correctFeedback.length > 0, `${challenge.id} correct feedback`);
      }
    }
  });

  it('has unique challenge ids', () => {
    const ids = challenges.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length);
  });

  it('names every layer with the learner-facing wording, not the jargon', () => {
    const leastPrivilege = find('check-least-privilege').identify.options.find(
      (o) => o.id === 'least-privilege',
    )!;
    assert.equal(leastPrivilege.label, 'Limit file access');
    assert.equal(leastPrivilege.note, 'Least privilege');
  });
});

describe('the closing chain', () => {
  it('gives every control a one-word function for the final screen', () => {
    assert.deepEqual(
      scenario.controls.map((c) => c.functionWord),
      ['Filter', 'Recognise', 'Protect', 'Detect', 'Limit'],
    );
  });
});
