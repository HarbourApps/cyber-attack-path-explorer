/**
 * Journey tests. Run with `npm test` (Node's built-in test runner — no test
 * framework dependency).
 *
 * These lock down the educational claims the journey makes: each layer acts
 * where it says it does, detection is never confused with prevention, a layer
 * that works is explicitly said to have worked, and the branches that continue
 * the story are clearly labelled as hypothetical rather than as bypasses.
 */

import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { describe, it } from 'node:test';

import { harbourAccountancy as scenario } from '../src/content/scenarios/harbourAccountancy.ts';
import { resolveJourney, summariseLayers } from '../src/engine/journey.ts';
import { resolveStepPacing } from '../src/engine/pacing.ts';
import type { AttackStepData, DefenceStepData, NoteStepData } from '../src/engine/types.ts';

const LAST = scenario.journey.length - 1;
const indexOf = (id: string) => scenario.journey.findIndex((s) => s.id === id);
const at = (id: string) => resolveJourney(scenario, indexOf(id));
const step = (id: string) => scenario.journey[indexOf(id)];

describe('the original attack', () => {
  it('succeeds all the way to the client files', () => {
    const state = at('orig-files');
    assert.equal(state.resolved.outcome, 'succeeded');
    assert.equal(state.nodeLabels['client-files'], 'Data exposed');
  });

  it('runs with no layers in place', () => {
    for (const id of ['orig-email', 'orig-click', 'orig-credentials', 'orig-signin', 'orig-files']) {
      assert.deepEqual(at(id).activeLayers, [], id);
    }
  });

  it('marks every stage of the path as compromised', () => {
    const state = at('baseline-outcome');
    assert.deepEqual(
      scenario.nodes.map((n) => state.nodeStates[n.id]),
      ['compromised', 'compromised', 'compromised', 'compromised', 'compromised'],
    );
  });

  it('describes each stage in its own words, not all "compromised"', () => {
    const state = at('baseline-outcome');
    assert.deepEqual(
      scenario.nodes.map((n) => state.nodeLabels[n.id]),
      ['Link followed', 'Delivered', 'Credentials exposed', 'Account accessed', 'Data exposed'],
    );
  });

  it('keeps the opening screen copy aligned with its narrated events', () => {
    const opening = ['orig-email', 'orig-click', 'orig-credentials', 'orig-signin', 'orig-files'];
    assert.deepEqual(
      opening.map((id) => {
        const item = step(id) as AttackStepData;
        return [
          item.heading,
          item.narrative,
          item.successStateLabel,
          item.teachingPoint?.text ?? item.media?.note,
        ];
      }),
      [
        [
          'A convincing email arrives',
          'Sarah receives what looks like a routine password-reset email. It appears familiar and urgent.',
          'Delivered',
          'The message is designed to look like an ordinary work request.',
        ],
        [
          'Sarah follows the link',
          'The link opens a page designed to look like the normal sign-in service Sarah uses for work.',
          'Link followed',
          'The attacker is relying on the fake page looking familiar.',
        ],
        [
          'Credentials entered on a fake sign-in page',
          'Sarah enters her email address and password. Because the page is fake, those credentials are now exposed to the attacker.',
          'Credentials exposed',
          "The attacker now has Sarah's sign-in credentials.",
        ],
        [
          'The attacker signs in',
          "The attacker uses Sarah's exposed credentials. No additional verification is required, so the Microsoft 365 account is accessed.",
          'Account accessed',
          'Knowing the password was enough to access the account.',
        ],
        [
          'Client files accessed',
          "Sarah's account can reach more information than her role needs, allowing the attacker to access sensitive client files.",
          'Data exposed',
          'The permissions on one account determine how much damage an attacker can do after gaining access.',
        ],
      ],
    );
  });

  it('aligns the introduction, breach outcome and weaknesses with their narration', () => {
    assert.equal(
      scenario.intro,
      'Sarah works in Accounts at a small business using Microsoft 365. Her account can access information the organisation needs to protect.',
    );

    const outcome = step('baseline-outcome');
    assert.equal(outcome.kind, 'outcome');
    if (outcome.kind === 'outcome') {
      assert.equal(outcome.heading, 'Sensitive data exposed');
      assert.equal(
        outcome.supportingText,
        'Several weaknesses had to line up for the attacker to reach sensitive information.',
      );
    }

    const weaknesses = step('weaknesses');
    assert.equal(weaknesses.kind, 'weaknesses');
    if (weaknesses.kind === 'weaknesses') {
      assert.equal(
        weaknesses.lead,
        'The attacker relied on several weaknesses. Each one gives the organisation an opportunity to break or weaken the attack path.',
      );
    }

    assert.deepEqual(
      scenario.posture.map(({ label, explanation }) => [label, explanation]),
      [
        ['No MFA', 'The exposed credentials were enough to sign in.'],
        ['Broad file access', "Sarah's account could reach more information than her role required."],
        [
          'No unusual-login monitoring',
          'The unexpected account access did not immediately generate an alert.',
        ],
        ['Basic email filtering', "The suspicious email reached Sarah's inbox."],
      ],
    );
  });

  it('uses neutral event language rather than blaming Sarah', () => {
    assert.doesNotMatch(JSON.stringify(scenario), /deceived|careless|fooled|at fault/i);
  });

  it('snapshots the original path for the final comparison', () => {
    const end = resolveJourney(scenario, LAST);
    assert.equal(end.baselineNodeLabels['client-files'], 'Data exposed');
    assert.equal(end.baselineNodeStates.m365, 'compromised');
  });
});

describe('the exercise instructions', () => {
  const instructions = step('exercise-intro');

  it('sits between the weaknesses and the first layer', () => {
    assert.ok(indexOf('exercise-intro') > indexOf('weaknesses'));
    assert.ok(indexOf('exercise-intro') < indexOf('add-filtering'));
  });

  it('explains the loop the learner is about to repeat', () => {
    assert.equal(instructions.kind, 'exercise');
    if (instructions.kind !== 'exercise') return;
    assert.equal(instructions.heading, 'Build the defence layers');
    assert.deepEqual(
      instructions.flow.map((item) => item.label),
      ['Add a control', 'Replay the attack', 'See what changes'],
    );
    assert.equal(instructions.actionLabel, 'Start building the defences');
  });

  it('adds no layer of its own', () => {
    assert.deepEqual(at('exercise-intro').activeLayers, []);
    assert.equal(at('exercise-intro').layersIntroduced, 0);
  });

  /*
   * The illustration arrived, so it takes the frame the placeholder was
   * holding. The placeholder path stays in the component for the next
   * scenario, but this screen no longer uses it.
   */
  it('shows the supplied illustration rather than a placeholder', () => {
    if (instructions.kind !== 'exercise') return;
    assert.ok(instructions.media, 'the illustration should be wired up');
    assert.equal(instructions.media!.src, './assets/compressed/11_defence_layers.png');
    assert.equal(instructions.media!.layout, 'side');
    assert.equal(instructions.mediaPlaceholder, undefined, 'the stand-in is no longer needed');
  });
});

describe('status wording', () => {
  it('says the same thing about exposed credentials everywhere', () => {
    const labels = new Set<string>();
    for (const item of scenario.journey) {
      if (item.kind === 'note' && item.nodeEffect?.nodeId === 'laptop') {
        labels.add(item.nodeEffect.label);
      }
      if (item.kind === 'attack' && item.targetNodeId === 'laptop') {
        labels.add(item.successStateLabel);
      }
    }
    assert.deepEqual([...labels], ['Credentials exposed']);
  });

  it('does not switch between stolen and exposed in the check', () => {
    for (const challenge of scenario.knowledgeCheck) {
      for (const entry of challenge.path ?? []) {
        if (entry.nodeId !== 'laptop') continue;
        assert.equal(entry.label, 'Credentials exposed', challenge.id);
      }
    }
  });
});

describe('layer 1 — email filtering', () => {
  it('is not active until the learner adds it', () => {
    assert.deepEqual(at('add-filtering').activeLayers, []);
  });

  it('blocks the original phishing attempt on the replay', () => {
    const state = at('replay-filtering');
    assert.equal(state.activeLayers.map((c) => c.id).join(), 'email-filtering');
    assert.equal(state.resolved.outcome, 'prevented');
    assert.equal(state.nodeStates.email, 'blocked');
    assert.equal(state.nodeLabels.email, 'Blocked');
  });

  it('says explicitly that the attempt failed', () => {
    assert.equal(at('replay-filtering').resolved.successNote, 'The first attack no longer works.');
  });

  it('starts the replay from a clean path rather than the breached one', () => {
    const state = at('replay-filtering');
    assert.equal(state.nodeStates['client-files'], 'neutral');
    assert.equal(state.nodeStates.m365, 'neutral');
  });

  it('continues the journey instead of pretending filtering failed', () => {
    const adapt = step('adapt-to-awareness') as NoteStepData;
    assert.equal(adapt.kind, 'note');
    assert.match(adapt.narrative, /That attempt failed/i);
    assert.match(adapt.narrative, /do not always repeat exactly the same approach/i);
  });
});

describe('layer 2 — security awareness', () => {
  it('lets the second message reach Sarah', () => {
    assert.equal(at('adapt-to-awareness').nodeLabels.email, 'Delivered');
  });

  it('has Sarah report the request once training is in place', () => {
    const state = at('replay-awareness');
    assert.equal(state.resolved.outcome, 'prevented');
    assert.equal(state.nodeStates.employee, 'blocked');
    assert.equal(state.nodeLabels.employee, 'Reported');
  });

  it('never implies training is perfect', () => {
    const caveat = at('replay-awareness').resolved.caveat!;
    assert.match(caveat, /cannot guarantee/i);
    assert.match(caveat, /not a claim of perfect protection/i);
  });
});

describe('layer 3 — MFA', () => {
  it('labels the credential exposure as a deliberate branch, not a bypass', () => {
    const branch = step('branch-to-mfa') as NoteStepData;
    assert.match(branch.narrative, /The phishing attempt failed/i);
    assert.match(branch.narrative, /the scenario now assumes/i);
    assert.match(branch.caveat!, /deliberately left abstract/i);
  });

  it('exposes the credentials without explaining how', () => {
    const state = at('branch-to-mfa');
    assert.equal(state.nodeLabels.laptop, 'Credentials exposed');
  });

  it('blocks a password-only sign-in', () => {
    const state = at('replay-mfa');
    assert.equal(state.resolved.outcome, 'prevented');
    assert.equal(state.nodeStates.m365, 'blocked');
    assert.equal(state.nodeLabels.m365, 'Blocked');
  });

  it('keeps the distinction between exposure and sufficiency', () => {
    assert.equal(
      at('replay-mfa').resolved.caveat,
      'MFA did not stop the password being exposed. It stopped the exposed password being enough.',
    );
  });
});

describe('the post-MFA continuation', () => {
  const branch = step('branch-to-monitoring') as NoteStepData;

  it('is clearly identified as hypothetical', () => {
    assert.match(branch.heading, /What if access still occurs\?/i);
    assert.match(branch.narrative, /The password-based attempt was stopped/i);
    assert.match(branch.narrative, /what happens if an account is accessed/i);
    assert.match(branch.caveat!, /hypothetical continuation/i);
    assert.match(branch.caveat!, /not a claim that this attacker could get past/i);
  });

  it('offers no bypass detail anywhere in the journey', () => {
    const text = JSON.stringify(scenario).toLowerCase();
    for (const phrase of [
      'bypass mfa',
      'evade',
      'how to steal',
      'exploit',
      'malware',
      'keylogger',
      'session token',
      'phishing kit',
    ]) {
      assert.ok(!text.includes(phrase), `journey text should not mention "${phrase}"`);
    }
  });

  it('shows the account being accessed with nothing noticing', () => {
    const state = at('access-occurs');
    assert.equal(state.resolved.outcome, 'succeeded');
    assert.equal(state.nodeLabels.m365, 'Account accessed');
  });
});

describe('layer 4 — login monitoring', () => {
  const state = at('replay-monitoring');

  it('detects rather than blocks', () => {
    assert.equal(state.resolved.outcome, 'detected');
    assert.equal(state.nodeStates.m365, 'detected');
    assert.equal(state.nodeLabels.m365, 'Accessed — detected');
  });

  it('does not stop the access from having happened', () => {
    assert.notEqual(state.nodeStates.m365, 'blocked');
    assert.match(state.resolved.narrative!, /The sign-in succeeds/i);
    assert.match(state.resolved.caveat!, /Detection is not the same as prevention/i);
  });
});

describe('layer 5 — least privilege', () => {
  const state = at('replay-least-privilege');

  it('limits access to the sensitive files', () => {
    assert.equal(state.resolved.outcome, 'limited');
    assert.equal(state.nodeStates['client-files'], 'protected');
    assert.equal(state.nodeLabels['client-files'], 'Access limited');
  });

  it('leaves the account compromised — it limits impact, it does not prevent', () => {
    assert.equal(state.nodeStates.m365, 'detected');
    assert.match(state.resolved.caveat!, /did not become a major data breach/i);
    assert.match(state.resolved.caveat!, /limits the consequences rather than preventing/i);
  });
});

describe('the closing summary', () => {
  const state = resolveJourney(scenario, LAST);
  const layers = summariseLayers(state);

  it('has one row per layer, in the order they were introduced', () => {
    assert.deepEqual(
      layers.map((l) => l.control.id),
      scenario.controls.map((c) => c.id),
    );
  });

  it('reports what actually happened to each attempt', () => {
    assert.deepEqual(
      layers.map((l) => [l.event, l.stateLabel, l.outcome]),
      [
        ['Original phishing attempt', 'Blocked', 'prevented'],
        ['Suspicious request', 'Reported', 'prevented'],
        ['Credentials exposed', 'Blocked', 'prevented'],
        ['Unexpected account access', 'Accessed — detected', 'detected'],
        ['Sensitive files', 'Access limited', 'limited'],
      ],
    );
  });

  it('credits no layer with an event it did not affect', () => {
    for (const row of layers) {
      const resolved = state.history.find(
        (h) => h.actingControl?.id === row.control.id && h.step.kind === 'attack',
      );
      assert.ok(resolved, `${row.control.id} must trace back to a resolved step`);
      assert.equal((resolved!.step as AttackStepData).eventLabel, row.event);
    }
  });

  it('ends on a path that shows detection and limitation together', () => {
    assert.equal(state.nodeLabels.m365, 'Accessed — detected');
    assert.equal(state.nodeLabels['client-files'], 'Access limited');
  });

  it('has all five layers in place by the end', () => {
    assert.equal(state.activeLayers.length, 5);
  });
});

describe('the stage visuals', () => {
  const withMedia = scenario.journey.filter((s) => s.media);

  it('puts a visual on the stages the artwork was made for', () => {
    assert.deepEqual(
      withMedia.map((s) => [s.id, s.media!.src.split('/').pop()]),
      [
        ['orig-email', '02-phishing-email.png'],
        ['orig-click', '08-sarah-follows-link.png'],
        ['orig-credentials', '03-fake-sign-in-page.png'],
        ['orig-signin', '09-attacker-account-access.png'],
        ['orig-files', '10-client-files-exposed.png'],
        ['exercise-intro', '11_defence_layers.png'],
        ['add-monitoring', '04-login-monitoring-alert.png'],
        ['add-least-privilege', '05-least-privilege-access.png'],
      ],
    );
    assert.equal(scenario.hero?.src.split('/').pop(), '01-sarah-office-intro.png');
  });

  /*
   * The original attack now runs as a picture sequence: every narrated beat
   * shows what happened, and no two beats show the same thing.
   */
  it('gives every beat of the original attack a visual of its own', () => {
    const beats = ['orig-email', 'orig-click', 'orig-credentials', 'orig-signin', 'orig-files'];
    const sources = beats.map((id) => {
      const item = step(id);
      assert.ok(item.media, `${id} has no visual`);
      return item.media!.src;
    });
    assert.equal(new Set(sources).size, sources.length, 'a visual is used on two beats');
  });

  it('keeps the defence and summary artwork out of the attack sequence', () => {
    const attackArt = scenario.journey
      .filter((s) => s.phase === 'attack' && s.media)
      .map((s) => s.media!.src);
    for (const reserved of ['04-login-monitoring-alert', '05-least-privilege-access']) {
      assert.ok(
        !attackArt.some((src) => src.includes(reserved)),
        `${reserved} belongs to a defence layer, not the original attack`,
      );
    }
  });

  it('points every visual at a file that is actually there', () => {
    const all = [scenario.hero, ...withMedia.map((s) => s.media!)].filter(Boolean);
    for (const media of all) {
      const file = media!.src.replace(/^\.\//, '');
      assert.ok(existsSync(new URL(`../public/${file}`, import.meta.url)), `${media!.src} missing`);
    }
  });

  it('describes every visual, and states its size so nothing reflows', () => {
    for (const media of [scenario.hero!, ...withMedia.map((s) => s.media!)]) {
      assert.ok(media.alt.length > 30, `${media.src} needs a real description`);
      assert.ok(media.width > 0 && media.height > 0, `${media.src} has no intrinsic size`);
    }
  });

  it('loads only the opening photograph eagerly', () => {
    assert.equal(scenario.hero!.eager, true);
    for (const step of withMedia) assert.notEqual(step.media!.eager, true, step.id);
  });

  it('gives a stage carrying a visual time to be looked at', () => {
    for (const step of withMedia) {
      const pace = resolveStepPacing(step);
      if (pace.mode !== 'auto') continue;
      assert.ok(pace.durationMs >= 4000, `${step.id} shows its visual for ${pace.durationMs}ms`);
    }
  });

  it('keeps the knowledge check free of them — the answer is not on screen', () => {
    for (const challenge of scenario.knowledgeCheck) {
      assert.ok(!('media' in challenge), `${challenge.id} should not carry artwork`);
    }
  });
});

describe('learner-facing progress', () => {
  it('counts layers, not internal steps', () => {
    assert.equal(at('baseline-outcome').layersIntroduced, 0);
    assert.equal(at('add-filtering').layersIntroduced, 1);
    assert.equal(at('replay-filtering').layersIntroduced, 1);
    assert.equal(at('add-mfa').layersIntroduced, 3);
    assert.equal(at('add-least-privilege').layersIntroduced, 5);
    assert.equal(resolveJourney(scenario, LAST).layersIntroduced, scenario.controls.length);
  });
});

describe('no shop remains', () => {
  /**
   * Everything the learner is taught, minus the descriptions of the artwork —
   * one of the illustrations shows a file list containing "Budget Q2.xlsx",
   * and its alt text has to say so. The mechanic is what is being checked here.
   */
  const teachingText = JSON.stringify(scenario, (key, value) =>
    key === 'media' || key === 'hero' ? undefined : value,
  );

  it('carries no prices, budget or spending mechanic', () => {
    assert.doesNotMatch(teachingText, /£|\$|budget|\bcosts?\b|\bspend\b|\bprice\b/i);
    for (const control of scenario.controls) {
      for (const field of ['cost', 'price', 'budget']) {
        assert.ok(!(field in control), `${control.id} still has a ${field}`);
      }
    }
    for (const field of ['budget', 'currency']) {
      assert.ok(!(field in scenario), `scenario still has a ${field}`);
    }
  });

  it('uses no percentage or overall security score', () => {
    const text = JSON.stringify(scenario);
    assert.doesNotMatch(text, /\d+%|resilience score|out of 100/i);
  });

  it('teaches exactly the five core layers', () => {
    assert.deepEqual(
      scenario.controls.map((c) => c.id),
      [
        'email-filtering',
        'awareness-training',
        'mfa',
        'login-monitoring',
        'least-privilege',
      ],
    );
    assert.deepEqual(
      scenario.controls.map((c) => c.type),
      ['preventive', 'human', 'preventive', 'detective', 'limiting'],
    );
  });
});

describe('journey data integrity', () => {
  it('only references nodes and controls that exist', () => {
    const nodeIds = new Set(scenario.nodes.map((n) => n.id));
    const controlIds = new Set(scenario.controls.map((c) => c.id));

    for (const item of scenario.journey) {
      if (item.kind === 'attack') {
        assert.ok(nodeIds.has(item.targetNodeId), `${item.id} target`);
        for (const interaction of item.interactions) {
          assert.ok(controlIds.has(interaction.controlId), `${item.id} → ${interaction.controlId}`);
        }
      }
      if (item.kind === 'note' && item.nodeEffect) {
        assert.ok(nodeIds.has(item.nodeEffect.nodeId), `${item.id} node effect`);
      }
      if (item.kind === 'defence') {
        assert.ok(controlIds.has(item.controlId), `${item.id} control`);
      }
    }

    for (const posture of scenario.posture) {
      assert.ok(controlIds.has(posture.improvedByControlId), `${posture.label} control`);
    }
  });

  it('introduces every layer exactly once, before it is ever needed', () => {
    const introduced = scenario.journey.filter(
      (s): s is DefenceStepData => s.kind === 'defence',
    );
    assert.equal(introduced.length, scenario.controls.length);

    for (const control of scenario.controls) {
      const introIndex = introduced.findIndex((d) => d.controlId === control.id);
      assert.ok(introIndex >= 0, `${control.id} is never introduced`);
    }

    // Every layer must be in place before the step whose outcome it changes.
    for (const [i, item] of scenario.journey.entries()) {
      if (item.kind !== 'attack') continue;
      for (const interaction of item.interactions) {
        const defenceIndex = scenario.journey.findIndex(
          (s) => s.kind === 'defence' && s.controlId === interaction.controlId,
        );
        assert.ok(
          defenceIndex < i,
          `${item.id} relies on ${interaction.controlId} before it is introduced`,
        );
      }
    }
  });

  it('has unique step ids', () => {
    const ids = scenario.journey.map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length);
  });

  it('keeps every narration short enough to read at a glance', () => {
    for (const item of scenario.journey) {
      if (item.kind !== 'attack' && item.kind !== 'note') continue;
      const sentences = item.narrative.split(/(?<=\.)\s/).length;
      assert.ok(sentences <= 3, `${item.id} has ${sentences} sentences`);
    }
  });

  it('gives every weakness the three expandable explanations', () => {
    for (const item of scenario.posture) {
      assert.ok(item.vulnerability.length > 0, `${item.label} vulnerability`);
      assert.ok(item.consequence.length > 0, `${item.label} consequence`);
      assert.ok(item.mitigation.length > 0, `${item.label} mitigation`);
      assert.ok(item.explanation.length < 90, `${item.label} card line is too long`);
    }
  });

  it('gives every layer a description, a limitation and a summary lesson', () => {
    for (const control of scenario.controls) {
      assert.ok(control.description.length > 0, `${control.id} description`);
      assert.ok(control.limitation.length > 0, `${control.id} limitation`);
      assert.ok(control.lesson.length > 0, `${control.id} lesson`);
      assert.ok(control.shortName.length > 0, `${control.id} shortName`);
      assert.ok(control.functionLabel.length > 0, `${control.id} functionLabel`);
    }
  });

  it('does not repeat the weakness explanations in the layer introductions', () => {
    for (const posture of scenario.posture) {
      for (const control of scenario.controls) {
        assert.notEqual(control.description, posture.vulnerability);
        assert.notEqual(control.detail, posture.consequence);
        assert.notEqual(control.description, posture.mitigation);
      }
    }
  });

  it('starts on an attack and ends on the completion screen', () => {
    assert.equal(scenario.journey[0].kind, 'attack');
    assert.equal(scenario.journey[LAST].kind, 'completion');
  });

  it('never resolves past the end of the journey', () => {
    assert.equal(resolveJourney(scenario, 999).index, LAST);
    assert.equal(resolveJourney(scenario, -5).index, 0);
  });
});
