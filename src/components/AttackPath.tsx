/**
 * The attack path — the visual centrepiece of the whole app.
 *
 * Purely presentational: it renders whatever node states the engine produced,
 * so the same component serves the intro, the live run and the before/after
 * comparison. Nodes the attack has not touched yet stay deliberately subdued so
 * the learner's eye lands on the one stage that is happening right now.
 */

import { Fragment } from 'react';

import type { NodeState, Scenario } from '../engine/types';
import { Icon } from './icons/Icon';
import { STATE_ICON } from './ui/StatePill';

type EdgeState = 'idle' | 'travelled' | 'stopped';

interface AttackPathProps {
  scenario: Scenario;
  nodeStates: Record<string, NodeState>;
  /** Learner-facing badge per node ("Link followed", "Blocked", "Not reached"). */
  nodeLabels?: Record<string, string>;
  /** Node the attacker is acting on right now — glows and pulses. */
  currentNodeId?: string;
  /** Fade nodes the story has not reached yet. */
  dimUnvisited?: boolean;
  /** Smaller nodes for the results comparison. */
  compact?: boolean;
}

const REACHED: NodeState[] = ['compromised', 'detected'];
const HALTED: NodeState[] = ['blocked', 'protected'];

/**
 * A barrier is drawn only where the attacker actually tried to move and was
 * refused, so at most one "stopped" marker ever appears on the path.
 */
function edgeState(left: NodeState, right: NodeState): EdgeState {
  if (REACHED.includes(left) && HALTED.includes(right)) return 'stopped';
  if (REACHED.includes(left) && REACHED.includes(right)) return 'travelled';
  return 'idle';
}

export function AttackPath({
  scenario,
  nodeStates,
  nodeLabels,
  currentNodeId,
  dimUnvisited = false,
  compact = false,
}: AttackPathProps) {
  return (
    <div className={`path${compact ? ' path--compact' : ''}`}>
      <ol className="path__track">
        {scenario.nodes.map((node, index) => {
          const state = nodeStates[node.id] ?? 'neutral';
          const label = nodeLabels?.[node.id];
          const isCurrent = currentNodeId === node.id;
          const next = scenario.nodes[index + 1];
          const edge = next ? edgeState(state, nodeStates[next.id] ?? 'neutral') : null;
          const dim = dimUnvisited && state === 'neutral' && !isCurrent;

          return (
            <Fragment key={node.id}>
              <li
                className={[
                  'node',
                  `node--${state}`,
                  isCurrent ? 'node--current' : '',
                  dim ? 'node--dim' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-label={`${node.label}. ${label ?? 'Waiting'}.`}
              >
                <span className="node__icon">
                  {node.image ? (
                    <img className="node__art" src={node.image} alt="" />
                  ) : (
                    <Icon name={node.icon} size={compact ? 18 : 26} />
                  )}
                  {state !== 'neutral' && (
                    <span className="node__marker" aria-hidden="true">
                      <Icon name={STATE_ICON[state]} size={compact ? 10 : 12} />
                    </span>
                  )}
                </span>
                <span className="node__label">{node.label}</span>
                {label && <span className={`node__state node__state--${state}`}>{label}</span>}
              </li>

              {next && (
                <li className={`connector connector--${edge}`} aria-hidden="true">
                  <span className="connector__line" />
                  {edge === 'stopped' && (
                    <span className="connector__shield">
                      <Icon name="shield-check" size={compact ? 11 : 13} />
                    </span>
                  )}
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}
