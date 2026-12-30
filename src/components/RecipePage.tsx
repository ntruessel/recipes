import { useEffect, useState } from 'react';
import { checkToken, commitRecipe, GitHubError, loadRecipe } from '../github';
import { checkName, type Recipe as RecipeData, type RecipeFile, tidyRecipe, toFileName } from '../recipe';
import { homePath } from '../urls';
import { Recipe } from './Recipe';
import { TokenDialog } from './TokenDialog';

const tokenKey = 'github-token';

type Action = 'edit' | 'save' | 'remove';

export const RecipePage = ({ file }: { file: RecipeFile }) => {
  const [name, setName] = useState(file.name);
  const [mode, setMode] = useState<'read' | 'edit' | 'preview' | 'deleted'>(file.name ? 'read' : 'edit');
  /** The last known saved version. Its sha is only current while editing, which always starts by loading. */
  const [saved, setSaved] = useState<{ recipe: RecipeData; sha?: string }>({ recipe: file.recipe });
  const [draft, setDraft] = useState(file.recipe);
  const [busy, setBusy] = useState(false);
  /** What to do once the user has entered a token. */
  const [waitingForToken, setWaitingForToken] = useState<Action>();
  const [message, setMessage] = useState<{ text: string; isError?: boolean }>();

  const recipe = tidyRecipe(draft);
  const previous = name ? { name, sha: saved.sha! } : undefined;
  const editable = mode === 'edit' && !busy;
  const changed = JSON.stringify(recipe) !== JSON.stringify(saved.recipe);

  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  /**
   * Runs an action that needs the token, asking for one if it is missing or rejected.
   * Editing is paused meanwhile, unless the action runs in the background.
   */
  const withToken = async (action: Action, run: (token: string) => Promise<void>, inBackground = false) => {
    setMessage(undefined);
    const token = localStorage.getItem(tokenKey);
    if (!token) return setWaitingForToken(action);
    if (!inBackground) setBusy(true);
    try {
      await run(token);
    } catch (error) {
      setMessage({ text: (error as Error).message, isError: true });
      if (error instanceof GitHubError && error.tokenRejected) setWaitingForToken(action);
    } finally {
      if (!inBackground) setBusy(false);
    }
  };

  const edit = () => {
    // There is nothing to load for a new recipe, but a missing or expired token should show up before writing it.
    if (!name) return withToken('edit', checkToken, true);
    return withToken('edit', async (token) => {
      const loaded = await loadRecipe(name, token);
      setSaved(loaded);
      setDraft(loaded.recipe);
      setMode('edit');
    });
  };

  // New recipes are in edit mode from the start.
  useEffect(() => {
    if (!file.name) edit();
  }, []);

  const describeChange = () => {
    if (!name) return `${recipe.title} hinzufügen`;
    if (recipe.title === saved.recipe.title) return `${recipe.title} bearbeiten`;
    return `${saved.recipe.title} umbenennen in ${recipe.title}`;
  };

  const save = () => {
    return withToken('save', async (token) => {
      const next = { name: toFileName(recipe.title), recipe };
      checkName(next.name);
      await commitRecipe({ previous, next, message: describeChange() }, token);
      setName(next.name);
      setSaved({ ...saved, recipe });
      setDraft(recipe);
      setMode('read');
      setMessage({
        text:
          next.name === name
            ? 'Gespeichert. In etwa einer Minute ist die Änderung für alle sichtbar.'
            : 'Gespeichert. In etwa einer Minute erscheint das Rezept unter seiner neuen Adresse in der Liste.',
      });
      document.title = recipe.title;
    });
  };

  const remove = () => {
    return withToken('remove', async (token) => {
      await commitRecipe({ previous, message: `${saved.recipe.title} löschen` }, token);
      setDraft(saved.recipe);
      setMode('deleted');
      setMessage({ text: `«${saved.recipe.title}» wurde gelöscht und verschwindet in etwa einer Minute aus der Liste.` });
    });
  };

  const cancel = () => {
    if (changed && !confirm('Änderungen verwerfen?')) return;
    setDraft(saved.recipe);
    setMode('read');
    setMessage(undefined);
  };

  const confirmRemove = () => {
    if (confirm(`«${saved.recipe.title}» löschen?`)) remove();
  };

  const submitToken = (token: string, action: Action) => {
    localStorage.setItem(tokenKey, token);
    setWaitingForToken(undefined);
    ({ edit, save, remove })[action]();
  };

  const forgetToken = () => {
    localStorage.removeItem(tokenKey);
    setMessage({ text: 'Das Token wurde aus diesem Browser entfernt.' });
  };

  const cancelToken = () => {
    setWaitingForToken(undefined);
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
          {name && <button className="danger" disabled={busy} onClick={confirmRemove}>Rezept löschen</button>}
          <button className="quiet" disabled={busy} onClick={forgetToken}>Token vergessen</button>
        </div>
      )}
      <div className="bar">
        <div role="status">
          {message && !waitingForToken && (
            <p className={message.isError ? 'message error' : 'message'}>
              {message.text}
              <button className="quiet close" aria-label="Schliessen" onClick={() => setMessage(undefined)}>
                ×
              </button>
            </p>
          )}
        </div>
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
      {waitingForToken && (
        <TokenDialog
          error={message?.text}
          onSubmit={(token) => submitToken(token, waitingForToken)}
          onCancel={cancelToken}
        />
      )}
    </main>
  );
};
