/**
 * The compact layer indicator.
 *
 * Deliberately tiny: five words and a tick. It exists so the learner can feel
 * the organisation becoming more resilient as the story goes on — not to be a
 * second dashboard.
 */

import { Icon } from './icons/Icon';
import type { SecurityControl } from '../engine/types';

interface LayerTrackProps {
  controls: SecurityControl[];
  activeIds: string[];
  /** Highlights the layer that has just been added. */
  justAddedId?: string;
}

export function LayerTrack({ controls, activeIds, justAddedId }: LayerTrackProps) {
  const active = new Set(activeIds);

  return (
    <ul className="layer-track" aria-label="Security layers in place">
      {controls.map((control) => {
        const on = active.has(control.id);
        return (
          <li
            key={control.id}
            className={[
              'layer-track__item',
              on ? 'layer-track__item--on' : '',
              control.id === justAddedId ? 'layer-track__item--new' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <span className="layer-track__tick" aria-hidden="true">
              <Icon name={on ? 'check' : control.icon} size={11} />
            </span>
            {control.shortName}
            <span className="sr-only">{on ? ' — in place' : ' — not yet added'}</span>
          </li>
        );
      })}
    </ul>
  );
}
