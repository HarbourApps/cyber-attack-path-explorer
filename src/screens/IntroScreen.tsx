/**
 * Screen 1 — meet Sarah.
 *
 * A two-column opening: the scenario on the left, and on the right a
 * photograph of the person it happens to. The security weaknesses are *not*
 * shown here — the learner has to watch the attack succeed before finding out
 * why it did.
 */

import { AttackPath } from '../components/AttackPath';
import { Icon } from '../components/icons/Icon';
import { PlaybackControls } from '../components/ui/PlaybackControls';
import type { Playback } from '../components/ui/usePlayback';
import type { NodeState, Scenario } from '../engine/types';

interface IntroScreenProps {
  scenario: Scenario;
  onStart: () => void;
  onSkipIntroduction: () => void;
  introductionPlaying: boolean;
  playback: Playback;
}

export function IntroScreen({
  scenario,
  onStart,
  onSkipIntroduction,
  introductionPlaying,
  playback,
}: IntroScreenProps) {
  const neutral: Record<string, NodeState> = Object.fromEntries(
    scenario.nodes.map((node) => [node.id, 'neutral' as NodeState]),
  );

  return (
    <div className="screen intro">
      <div className="intro__col">
        <div className="intro__head">
          <h1 className="intro__title">Attack Path Explorer</h1>
          <p className="intro__proposition">
            See how one convincing email can develop into a much bigger security incident — and how
            security controls can change the outcome.
          </p>
        </div>

        <div className="intro__scenario">
          <p className="intro__org">{scenario.organisation}</p>
          <p className="intro__story">{scenario.intro}</p>
          <p className="intro__meta">
            {scenario.sector} <span aria-hidden="true">•</span> {scenario.headcount}{' '}
            <span aria-hidden="true">•</span> {scenario.region}
          </p>
        </div>

        <div className="intro__path">
          <AttackPath scenario={scenario} nodeStates={neutral} compact />
        </div>

        <div className="intro__actions">
          {introductionPlaying ? (
            <PlaybackControls
              playback={playback}
              onBack={() => undefined}
              onForward={onSkipIntroduction}
              canGoBack={false}
              canGoForward
            />
          ) : (
            <button className="btn btn--primary btn--lg" onClick={onStart}>
              Start Scenario
              <Icon name="arrow-right" size={18} />
            </button>
          )}
          <p className="intro__how">
            Watch the attack → Add a security layer → See exactly what changes
          </p>
        </div>
      </div>

      {/*
        Decorative: the scene is described by the text beside it, and the photo
        adds atmosphere rather than information the learner needs.
      */}
      {scenario.hero && (
        <div className="intro__hero">
          <img
            className="intro__hero-image"
            src={scenario.hero.src}
            alt=""
            width={scenario.hero.width}
            height={scenario.hero.height}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      )}
    </div>
  );
}
