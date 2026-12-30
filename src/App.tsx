/**
 * Attack Path Explorer — application root.
 *
 * Three views: the module library, and one module each. There is no router
 * library and no backend; the app is a single statically-served page, so the
 * "route" is one piece of state.
 *
 * `runKey` is bumped every time a module is opened. Because it keys the module
 * element, React unmounts the old one and mounts a fresh copy — which is what
 * guarantees a replay never inherits a prediction, a decision or a half-played
 * stage from the run before it.
 */

import { useCallback, useState } from 'react';

import { AppShell } from './components/AppShell';
import { Module1 } from './modules/module1/Module1';
import { Module2 } from './modules/module2/Module2';
import type { ModuleId } from './modules/registry';
import { ModuleLibrary } from './screens/ModuleLibrary';

type View = 'library' | ModuleId;

export default function App() {
  const [view, setView] = useState<View>('library');
  const [runKey, setRunKey] = useState(0);

  const open = useCallback((id: ModuleId) => {
    setRunKey((k) => k + 1);
    setView(id);
  }, []);

  const goHome = useCallback(() => setView('library'), []);

  /** Restart the module in place, with none of the previous run's state. */
  const replay = useCallback(() => setRunKey((k) => k + 1), []);

  if (view === 'email-compromise') {
    return <Module1 key={`m1-${runKey}`} onExit={goHome} />;
  }

  if (view === 'ransomware-recovery') {
    return <Module2 key={`m2-${runKey}`} onExit={goHome} onReplay={replay} />;
  }

  return (
    <AppShell>
      <ModuleLibrary onSelect={open} />
    </AppShell>
  );
}
