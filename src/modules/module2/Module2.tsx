/**
 * Module 02 — Ransomware & Recovery.
 *
 * One linear flow, held as a single index. The scenes before `brief` are the
 * incident as it happened to an unprepared organisation; the scenes after it are
 * the same incident with the learner inside the response.
 *
 * The transport at the bottom is Module 01's — the same `usePlayback` hook and
 * the same `PlaybackControls` component — so there is one set of playback
 * behaviours in this product rather than two. What it drives here is both the
 * narration and the scene's own pacing: with the module muted, Pause still stops
 * messages arriving and the speed control still changes how fast they do.
 *
 * Progression keeps passive narrative scenes automatic. A scene that asks the
 * learner for something plays its narration and waits for an explicit
 * in-content Continue. `resolveScenePacing`
 * decides which of those a scene is on, from the scene's own data and one fact
 * this component owns: whether the required interaction has been completed.
 *
 * All state that survives between scenes lives here — the prediction, the four
 * decisions, and which required interactions have been completed. Every scene
 * component is unmounted when the flow moves past it, so a replay (which resets
 * this state and remounts the module) cannot inherit anything from the run
 * before it.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';

import { AppShell } from '../../components/AppShell';
import { PlaybackControls } from '../../components/ui/PlaybackControls';
import { usePlayback } from '../../components/ui/usePlayback';
import { Comparison, RunTwoOutcome } from './Comparison';
import { IncidentStatus } from './components';
import { checkpointFor, FINAL_SCENE_ID, FLOW, PHASES, RATES } from './flow.ts';
import { narrationFor, resolutionNarrationFor } from './narration.ts';
import { resolveScenePacing } from './pacing.ts';
import { RunOne } from './RunOne';
import { RunTwo } from './RunTwo';
import { ScenePacingContext } from './useReveal.ts';
import {
  computeOutcome,
  initialDecisions,
  metricsAt,
  type Module2Decisions,
  type PredictionId,
} from './outcome.ts';

interface Module2Props {
  /** Back to the module library. */
  onExit: () => void;
  /** Restart the module with a clean slate. */
  onReplay: () => void;
}

export function Module2({ onExit, onReplay }: Module2Props) {
  const [index, setIndex] = useState(0);
  const [decisions, setDecisions] = useState<Module2Decisions>(initialDecisions);
  const [predictionLocked, setPredictionLocked] = useState(false);
  const [narrationEnabled, setNarrationEnabled] = useState(true);
  /*
   * Which required interactions are done, by scene id. Remembering them means
   * stepping back to look at something again does not lock the way forward a
   * second time — the learner has already done what the scene asked.
   */
  const [cleared, setCleared] = useState<ReadonlySet<string>>(() => new Set());

  const stage = FLOW[index];
  const outcome = useMemo(() => computeOutcome(decisions), [decisions]);

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, FLOW.length - 1)), []);
  const back = useCallback(() => {
    const nextIndex = Math.max(0, index - 1);
    if (FLOW[nextIndex]?.id === 'exploration') {
      setCleared((done) => {
        if (!done.has('exploration')) return done;
        const reset = new Set(done);
        reset.delete('exploration');
        return reset;
      });
    }
    setIndex(nextIndex);
  }, [index]);

  const update = useCallback((patch: Partial<Module2Decisions>) => {
    setDecisions((d) => ({ ...d, ...patch }));
  }, []);

  const lockPrediction = useCallback(() => {
    if (decisions.prediction === null) return;
    setPredictionLocked(true);
    next();
  }, [decisions.prediction, next]);

  const clearGate = useCallback((sceneId: string) => {
    setCleared((done) => (done.has(sceneId) ? done : new Set(done).add(sceneId)));
  }, []);

  /*
   * Scenes report their own interaction complete. Binding the id here keeps the
   * scene components from having to know what they are called.
   */
  const onGateCleared = useCallback(() => clearGate(stage.id), [clearGate, stage.id]);

  const gateOpen =
    !stage.gated ||
    (stage.id === 'prediction' ? predictionLocked : cleared.has(stage.id));
  const isLast = index >= FLOW.length - 1;

  /*
   * What the scene is currently paced by. A gated scene reports
   * `waitsForLearner` throughout: the setup track plays, and after the
   * interaction the resolution track (when present) also stays on screen until
   * its in-content Continue is pressed.
   *
   * Changing scene changes `stageKey`, which is what tears the previous track
   * down, so one scene's narration can never be heard over the next. A scene
   * that changes segment does the same, which is why committing a decision
   * hands over cleanly from the set-up track to the good-practice one.
   *
   * Autoplay: every scene here is arrived at by a click — opening the module,
   * pressing Next, or making a decision — so the browser already has the gesture
   * it requires. If a track is blocked or missing anyway, `usePlayback` falls
   * back to the scene's own reading time and the module keeps its pace: nothing
   * on screen depends on the audio.
   */
  const pacing = resolveScenePacing(stage, gateOpen, narrationEnabled);

  const playback = usePlayback({
    stageKey: `${stage.id}:${pacing.segment}`,
    durationMs: pacing.durationMs,
    minVisibleMs: pacing.minVisibleMs,
    narrationAudio: pacing.narrationAudio,
    postNarrationDelayMs: pacing.postNarrationDelayMs,
    rates: RATES,
    onElapsed: next,
    onNarrationEnabledChange: setNarrationEnabled,
  });

  const audioReady =
    !narrationEnabled || playback.state === 'completed' || playback.state === 'waiting-for-input';
  const canContinue =
    stage.id === 'exploration'
      ? gateOpen
      : stage.id === 'outcome'
        ? audioReady
        : Boolean(stage.gated && gateOpen && audioReady);

  /*
   * Warm what is about to be wanted: the recording that follows this scene's
   * decision, and the next scene's opening track. A scene that plays itself has
   * no room for a download — the hand-over between two tracks should be a beat,
   * not a wait.
   */
  useEffect(() => {
    const ahead = [resolutionNarrationFor(stage.id), narrationFor(FLOW[index + 1]?.id ?? '')];
    for (const src of ahead) {
      if (!src) continue;
      const warm = new Audio();
      warm.preload = 'auto';
      warm.src = src;
      warm.load();
    }
  }, [index, stage.id]);

  /*
   * Pause and speed drive the scene's own pacing as well as the narration, and
   * the narration clock is passed down with them: a scene whose reveals are cued
   * to the voice reads its position from here.
   */
  const scenePacing = useMemo(
    () => ({
      paused: playback.paused,
      rate: playback.rate,
      narration: playback.narrationTime,
    }),
    [playback.paused, playback.rate, playback.narrationTime],
  );

  /*
   * The live incident, shown above every scene of the managed run. The learner
   * should not have to reach the comparison to find out what a decision cost.
   */
  const checkpoint = checkpointFor(stage.id, decisions);
  const metrics = checkpoint ? metricsAt(decisions, checkpoint.at) : null;
  const priorMetrics = checkpoint?.from ? metricsAt(decisions, checkpoint.from) : null;

  /* Replaying a scene rebuilds it, so its staged reveals start again too. */
  const sceneKey = `${stage.id}:${playback.nonce}`;

  return (
    <AppShell steps={PHASES} activeStepId={stage.phase} onHome={onExit} scrollKey={index}>
      <ScenePacingContext.Provider value={scenePacing}>
        <div className={`screen m2 m2--${stage.tone}`}>
          {metrics && <IncidentStatus metrics={metrics} previous={priorMetrics} />}

          <div className="m2__scene">
            {stage.part === 'run1' && (
              <RunOne
                key={sceneKey}
                stageId={stage.id}
                onNext={next}
                canContinue={canContinue}
                onContinue={next}
                onGateCleared={onGateCleared}
                prediction={decisions.prediction}
                onPredict={(id: PredictionId) => update({ prediction: id })}
                predictionLocked={predictionLocked}
                onLockPrediction={lockPrediction}
              />
            )}

            {stage.part === 'run2' && (
              <RunTwo
                key={sceneKey}
                stageId={stage.id}
                onGateCleared={onGateCleared}
                canContinue={canContinue}
                onContinue={next}
                decisions={decisions}
                update={update}
              />
            )}

            {stage.id === 'outcome' && (
              <RunTwoOutcome
                key={sceneKey}
                outcome={outcome}
                canContinue={canContinue}
                onContinue={next}
              />
            )}

            {stage.id === 'comparison' && (
              <Comparison
                outcome={outcome}
                decisions={decisions}
                onReplay={onReplay}
                onExit={onExit}
              />
            )}
          </div>

          {/*
            The transport sits under the incident, in the same place on every
            scene, so it is somewhere the learner can rely on rather than a
            control that moves with the content.

            The comparison keeps the narration controls and loses Next: it is
            the end of the module and carries its own two actions, so a Next
            pointing nowhere would only be a dead control — but the learner
            still needs to be able to pause, replay or mute what is being said
            over it.
          */}
          <div className="stage-controls">
            <div className="stage-line" aria-hidden="true">
              {(playback.progress !== null || playback.durationMs !== null) && (
                <span
                  key={`${sceneKey}:${pacing.segment}`}
                  className={`stage-line__fill${playback.progress !== null ? ' stage-line__fill--audio' : ''}`}
                  style={
                    playback.progress !== null
                      ? { transform: `scaleX(${playback.progress})` }
                      : {
                          animationDuration: `${playback.durationMs}ms`,
                          animationPlayState: playback.paused ? 'paused' : 'running',
                        }
                  }
                />
              )}
            </div>

            <PlaybackControls
              playback={playback}
              onBack={back}
              onForward={stage.id === FINAL_SCENE_ID ? undefined : next}
              canGoBack={index > 0}
              canGoForward={!isLast && !stage.gated}
            />

            {!gateOpen && stage.id !== 'exploration' && (
              <p className="stage-controls__gate" aria-live="polite">
                Complete the step above to continue.
              </p>
            )}
          </div>
        </div>
      </ScenePacingContext.Provider>
    </AppShell>
  );
}
