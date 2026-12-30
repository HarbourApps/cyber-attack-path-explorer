/**
 * Module 01 — Email Compromise.
 *
 * This is the original Attack Path Explorer experience, unchanged: the intro,
 * and then the journey. Everything else — the attack, the weakness
 * explanations, each layer being introduced and the closing summary — is a step
 * *inside* the journey, which is what makes the experience continuous rather
 * than a sequence of separate screens.
 *
 * The only thing that moved when the module library arrived is the chrome: the
 * header, footer and disclaimer now come from `AppShell`.
 */

import { useCallback, useMemo, useState } from 'react';

import { AppShell, type ShellStep } from '../../components/AppShell';
import { Icon } from '../../components/icons/Icon';
import { Modal } from '../../components/ui/Modal';
import { usePlayback } from '../../components/ui/usePlayback';
import { usePrefetchMedia } from '../../components/ui/usePrefetchMedia';
import { comingSoonScenarios, defaultScenario } from '../../content/scenarios';
import { resolveJourney } from '../../engine/journey';
import { DEFAULT_POST_NARRATION_DELAY, resolveStepPacing } from '../../engine/pacing';
import type { JourneyPhase } from '../../engine/types';
import { IntroScreen } from '../../screens/IntroScreen';
import { JourneyScreen } from '../../screens/JourneyScreen';

const PHASES: (ShellStep & { id: JourneyPhase | 'intro' })[] = [
  { id: 'intro', label: 'Scenario' },
  { id: 'attack', label: 'Attack' },
  { id: 'layers', label: 'Layers' },
  { id: 'summary', label: 'Summary' },
  { id: 'check', label: 'Check' },
];

interface Module1Props {
  /** Back to the module library. */
  onExit: () => void;
}

export function Module1({ onExit }: Module1Props) {
  const scenario = defaultScenario;

  const [started, setStarted] = useState(false);
  const [introductionPlaying, setIntroductionPlaying] = useState(false);
  const [index, setIndex] = useState(0);
  const [showScenarios, setShowScenarios] = useState(false);
  const [shellOverlayOpen, setShellOverlayOpen] = useState(false);

  const state = useMemo(() => resolveJourney(scenario, index), [scenario, index]);
  const pacing = useMemo(() => resolveStepPacing(state.step), [state.step]);

  const advance = useCallback(() => {
    setIndex((i) => Math.min(i + 1, scenario.journey.length - 1));
  }, [scenario.journey.length]);

  /*
   * Stepping back is safe: the journey is a pure function of the index, so an
   * earlier stage resolves exactly as it did the first time — including the
   * layers, which count only from the defence step the learner has passed.
   */
  const goBack = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  /*
   * The journey plays itself, except where the learner has something to do.
   * A stage runs on a timer only while the scenario is actually on screen: a
   * modal means the learner is reading something else, and the last step has
   * nowhere left to go.
   */
  const isLastStep = state.index >= scenario.journey.length - 1;
  const modalOpen = showScenarios || shellOverlayOpen;
  const introPacing = scenario.introductionPacing;
  const currentNarrationAudio = started ? pacing.narrationAudio : introPacing?.narrationAudio;
  const automaticDuration = started
    ? !isLastStep && pacing.mode === 'auto'
      ? pacing.durationMs
      : null
    : (introPacing?.autoplayDuration ?? null);
  const postNarrationDelayMs = started
    ? pacing.postNarrationDelayMs
    : introPacing?.narrationAudio
      ? (introPacing.pauseAfterNarration ?? DEFAULT_POST_NARRATION_DELAY)
      : 0;
  const playbackActive = !modalOpen && (started || introductionPlaying);

  // Artwork and only the current/next narration clip are warmed ahead of use.
  usePrefetchMedia(scenario.journey, index, started, currentNarrationAudio);

  const handleElapsed = useCallback(() => {
    if (!started) {
      setIntroductionPlaying(false);
      setStarted(true);
      return;
    }
    advance();
  }, [advance, started]);

  const playback = usePlayback({
    stageKey: started ? state.step.id : 'scenario-introduction',
    durationMs: automaticDuration,
    narrationAudio: currentNarrationAudio,
    postNarrationDelayMs,
    active: playbackActive,
    onElapsed: handleElapsed,
  });

  const { activate, replay, resume } = playback;

  const start = useCallback(() => {
    setIndex(0);
    setIntroductionPlaying(true);
    resume();
    activate();
  }, [activate, resume]);

  const skipIntroduction = useCallback(() => {
    setIntroductionPlaying(false);
    setStarted(true);
  }, []);

  const restart = useCallback(() => {
    setIndex(0);
    setStarted(false);
    setIntroductionPlaying(false);
    resume();
    replay();
  }, [replay, resume]);

  const phase: JourneyPhase | 'intro' = started ? state.step.phase : 'intro';

  return (
    <AppShell
      steps={PHASES}
      activeStepId={phase}
      onHome={onExit}
      onOverlayChange={setShellOverlayOpen}
    >
      {started ? (
        <JourneyScreen
          scenario={scenario}
          state={state}
          pacing={pacing}
          playback={playback}
          onAdvance={advance}
          onBack={goBack}
          onRestart={restart}
          onOpenScenarios={() => setShowScenarios(true)}
        />
      ) : (
        <IntroScreen
          scenario={scenario}
          onStart={start}
          onSkipIntroduction={skipIntroduction}
          introductionPlaying={introductionPlaying}
          playback={playback}
        />
      )}

      {showScenarios && (
        <Modal title="Other scenarios" onClose={() => setShowScenarios(false)}>
          <div className="scenario-list">
            <div className="scenario-item scenario-item--live">
              <span className="scenario-item__icon">
                <Icon name="employee" size={17} />
              </span>
              <div>
                <div className="scenario-item__name">
                  {scenario.organisation}
                  <span className="tag tag--live">Available</span>
                </div>
                <p className="scenario-item__summary">{scenario.summary}</p>
              </div>
            </div>

            {comingSoonScenarios.map((item) => (
              <div className="scenario-item" key={item.id}>
                <span className="scenario-item__icon">
                  <Icon name={item.icon} size={17} />
                </span>
                <div>
                  <div className="scenario-item__name">
                    {item.organisation}
                    <span className="tag">Coming soon</span>
                  </div>
                  <p className="scenario-item__summary">{item.summary}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="scenario-list__foot">
            <button className="btn btn--secondary btn--sm" onClick={onExit}>
              Back to the module library
            </button>
          </div>
        </Modal>
      )}
    </AppShell>
  );
}
