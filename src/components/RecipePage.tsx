import { useEffect, useState } from 'react';
import { checkToken, commitRecipe, loadRecipe } from '../github';
import { checkName, type Recipe as RecipeData, type RecipeFile, tidyRecipe, toFileName } from '../recipe';
import { homePath, newRecipePath, recipePath } from '../urls';
import type { Deployment } from '../useDeployment';
import { useToken } from '../useToken';
import { type Message, Notice } from './Notice';
import { Recipe } from './Recipe';
import { TokenDialog } from './TokenDialog';

/** Whether the page can be left or replaced without interrupting anything, or even losing changes. */
export type Activity = 'reading' | 'editing' | 'unsaved';

interface Props {
  file: RecipeFile;
  deployment: Deployment;
  onActivity: (activity: Activity) => void;
}

export const RecipePage = ({ file, deployment, onActivity }: Props) => {
  /** The address of this page, which stays the same when the recipe is renamed. */
  const path = file.name ? recipePath(file.name) : newRecipePath;
  const [name, setName] = useState(file.name);
  const [mode, setMode] = useState<'read' | 'edit' | 'preview' | 'deleted'>(file.name ? 'read' : 'edit');
  /** The last known saved version. Its sha is only current while editing, which always starts by loading. */
  const [saved, setSaved] = useState<{ recipe: RecipeData; sha?: string }>({ recipe: file.recipe });
  const [draft, setDraft] = useState(file.recipe);
  const [message, setMessage] = useState<Message>();
  const { busy, runWithToken, forgetToken, tokenDialog } = useToken(setMessage);

  const recipe = tidyRecipe(draft);
  const previous = name ? { name, sha: saved.sha! } : undefined;
  const editable = mode === 'edit' && !busy;
  const changed = JSON.stringify(recipe) !== JSON.stringify(saved.recipe);
  const reading = (mode === 'read' || mode === 'deleted') && !busy && !tokenDialog;
  const activity = changed ? 'unsaved' : reading ? 'reading' : 'editing';

  useEffect(() => {
    onActivity(activity);
    return () => onActivity('reading');
  }, [activity]);

  useEffect(() => {
    if (saved.recipe.title) document.title = saved.recipe.title;
  }, [saved]);

  useEffect(() => {
    // New recipes are in edit mode from the start. A missing or expired token should show up before writing one.
    if (!file.name) runWithToken(checkToken, true);
  }, []);

  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  const edit = () => {
    return runWithToken(async (token) => {
      const loaded = await loadRecipe(name, token);
      setSaved(loaded);
      setDraft(loaded.recipe);
      setMode('edit');
    });
  };

  const describeChange = () => {
    if (!name) return `${recipe.title} hinzufügen`;
    if (recipe.title === saved.recipe.title) return `${recipe.title} bearbeiten`;
    return `${saved.recipe.title} umbenennen in ${recipe.title}`;
  };

  const save = () => {
    return runWithToken(async (token) => {
      const next = { name: toFileName(recipe.title), recipe };
      checkName(next.name);
      const commit = await commitRecipe({ previous, next, message: describeChange() }, token);
      setName(next.name);
      setSaved({ ...saved, recipe });
      setDraft(recipe);
      setMode('read');
      const messages =
        next.name === name
          ? {
              pending: 'Gespeichert. In etwa einer Minute ist die Änderung für alle sichtbar.',
              live: 'Gespeichert. Die Änderung ist jetzt für alle sichtbar.',
            }
          : {
              pending: 'Gespeichert. In etwa einer Minute erscheint das Rezept unter seiner neuen Adresse in der Liste.',
              live: 'Gespeichert. Das Rezept ist jetzt unter seiner neuen Adresse in der Liste.',
            };
      deployment.follow({ commit, path, nextPath: recipePath(next.name), ...messages }, token);
    });
  };

  const remove = () => {
    if (!confirm(`«${saved.recipe.title}» löschen?`)) return;
    return runWithToken(async (token) => {
      const commit = await commitRecipe({ previous, message: `${saved.recipe.title} löschen` }, token);
      setDraft(saved.recipe);
      setMode('deleted');
      deployment.follow(
        {
          commit,
          path,
          nextPath: homePath,
          pending: `«${saved.recipe.title}» wurde gelöscht und verschwindet in etwa einer Minute aus der Liste.`,
          live: `«${saved.recipe.title}» wurde gelöscht und ist nicht mehr in der Liste.`,
        },
        token,
      );
    });
  };

  const cancel = () => {
    if (changed && !confirm('Änderungen verwerfen?')) return;
    setDraft(saved.recipe);
    setMode('read');
    setMessage(undefined);
  };

  return (
    <main>
      <nav>
        <a href={homePath}>Alle Rezepte</a>
        {mode === 'read' && <button disabled={busy} onClick={edit}>Bearbeiten</button>}
      </nav>
      {mode !== 'deleted' && (
        <Recipe recipe={editable ? draft : recipe} onChange={editable ? setDraft : undefined} />
      )}
      {mode === 'edit' && (
        <div className="buttons">
          {name && <button className="danger" disabled={busy} onClick={remove}>Rezept löschen</button>}
          <button className="quiet" disabled={busy} onClick={forgetToken}>Token vergessen</button>
        </div>
      )}
      <div className="bar">
        <Notice
          message={message ?? deployment.message}
          onClose={message ? () => setMessage(undefined) : deployment.closeMessage}
        />
        {(mode === 'edit' || mode === 'preview') && (
          <div className="buttons toolbar">
            <button className="primary" disabled={busy || !changed || !toFileName(recipe.title)} onClick={save}>
              Speichern
            </button>
            {mode === 'edit' ? (
              <button disabled={busy} onClick={() => setMode('preview')}>Vorschau</button>
            ) : (
              <button disabled={busy} onClick={() => setMode('edit')}>Bearbeiten</button>
            )}
            {name && <button className="quiet" disabled={busy} onClick={cancel}>Abbrechen</button>}
          </div>
        )}
      </div>
      {tokenDialog && <TokenDialog {...tokenDialog} />}
    </main>
  );
};
