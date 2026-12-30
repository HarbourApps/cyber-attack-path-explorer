/**
 * The first screen: the module library.
 *
 * Two scenarios, side by side, each one described by what the learner will do
 * rather than by what it teaches. The cards carry a quiet diagram of their own
 * shape — a path for Module 01, a containment grid for Module 02 — so they read
 * as selectable incidents rather than as generic product cards.
 */

import { Icon } from '../components/icons/Icon';
import type { IconName } from '../engine/types';
import type { ModuleId } from '../modules/registry';
import { MODULES } from '../modules/registry';

interface ModuleLibraryProps {
  onSelect: (id: ModuleId) => void;
}

const META_ICONS: IconName[] = ['users', 'clock', 'sliders'];

export function ModuleLibrary({ onSelect }: ModuleLibraryProps) {
  return (
    <div className="screen library">
      <header className="library__head">
        <h1 className="library__title">Attack Path Explorer</h1>
        <p className="library__proposition">
          Explore realistic cyber incidents and see how security decisions change what happens next.
        </p>
        <p className="library__audience">
          <Icon name="employee" size={14} />
          Built for learners at all levels — no cyber-security background needed.
        </p>
      </header>

      <ul className="library__grid">
        {MODULES.map((module) => (
          <li key={module.id}>
            <article className={`module-card module-card--${module.accent}`}>
              <div className="module-card__top">
                <span className="module-card__number">{module.number}</span>
                <span className="module-card__status">
                  <span className="module-card__dot" aria-hidden="true" />
                  {module.status}
                </span>
              </div>

              <div className="module-card__body">
                <h2 className="module-card__title">{module.title}</h2>
                <p className="module-card__hook">{module.hook}</p>
              </div>

              <ModuleGlyph accent={module.accent} />

              <ul className="module-card__meta">
                {module.meta.map((item, i) => (
                  <li key={item}>
                    <Icon name={META_ICONS[i] ?? 'info'} size={13} />
                    {item}
                  </li>
                ))}
              </ul>

              <button className="btn btn--primary module-card__start" onClick={() => onSelect(module.id)}>
                Start Module
                <Icon name="arrow-right" size={17} />
              </button>
            </article>
          </li>
        ))}
      </ul>

      <p className="library__foot">
        Both modules use fictional organisations, people and events. Nothing here describes a real
        incident.
      </p>
    </div>
  );
}

/**
 * The card's own shape, drawn rather than described: Module 01 is a single
 * attack path, Module 02 is an environment where part of it holds.
 */
function ModuleGlyph({ accent }: { accent: 'path' | 'incident' }) {
  if (accent === 'path') {
    return (
      <div className="module-glyph module-glyph--path" aria-hidden="true">
        {['email', 'employee', 'laptop', 'cloud', 'files'].map((name, i) => (
          <span className="module-glyph__step" key={name}>
            {i > 0 && <span className="module-glyph__link" />}
            <span className={`module-glyph__node${i === 4 ? ' module-glyph__node--target' : ''}`}>
              <Icon name={name as IconName} size={14} />
            </span>
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="module-glyph module-glyph--grid" aria-hidden="true">
      {[
        { name: 'laptop', tone: 'hit' },
        { name: 'archive', tone: 'part' },
        { name: 'database', tone: 'held' },
        { name: 'users', tone: 'held' },
        { name: 'server', tone: 'held' },
        { name: 'shield-check', tone: 'safe' },
      ].map((cell) => (
        <span className={`module-glyph__cell module-glyph__cell--${cell.tone}`} key={cell.name}>
          <Icon name={cell.name as IconName} size={14} />
        </span>
      ))}
    </div>
  );
}
