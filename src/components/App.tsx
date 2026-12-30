import { useEffect, useState } from 'react';
import type { RecipeFile } from '../recipe';
import { useDeployment } from '../useDeployment';
import { goTo, useNavigation } from '../useNavigation';
import { type ListEntry, ListPage } from './ListPage';
import { type Activity, RecipePage } from './RecipePage';

/** What a page shows: the list, or one recipe. */
export type PageData = { recipes: ListEntry[] } | { file: RecipeFile };

/** Rendered by the build, and taken over by the client script. Stays in place when moving between pages. */
export const App = ({ initialData }: { initialData: PageData }) => {
  const [activity, setActivity] = useState<Activity>('reading');
  const { data, visit } = useNavigation(initialData, activity === 'unsaved');
  const deployment = useDeployment();
  const { liveChange, clearLiveChange } = deployment;

  useEffect(() => {
    // Shows the new version, but never interrupts editing.
    if (!liveChange || activity !== 'reading') return;
    clearLiveChange();
    // Browsers only look for a new offline copy when a page is loaded from scratch.
    navigator.serviceWorker?.getRegistration().then((registration) => registration?.update());
    goTo(location.pathname === liveChange.path ? liveChange.nextPath : location.pathname);
  }, [liveChange, activity]);

  // The key makes every visit start afresh, also when the same page is loaded again.
  return 'file' in data ? (
    <RecipePage key={visit} file={data.file} deployment={deployment} onActivity={setActivity} />
  ) : (
    <ListPage key={visit} recipes={data.recipes} deployment={deployment} />
  );
};
