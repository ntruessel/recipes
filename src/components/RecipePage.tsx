import { useEffect, useState } from 'react';
import { GitHubError, loadRecipe, saveRecipe } from '../github';
import { type Recipe as RecipeData, type RecipeFile, tidyRecipe, toFileName } from '../recipe';
import { homePath } from '../urls';
import { Recipe } from './Recipe';
import { TokenForm } from './TokenForm';

const tokenKey = 'github-token';

export const RecipePage = ({ file }: { file: RecipeFile }) => {
  const [name, setName] = useState(file.name);
  const [mode, setMode] = useState<'read' | 'edit' | 'preview'>(file.name ? 'read' : 'edit');
  /** The last known saved version. Its sha is only current while editing, which always starts by loading. */
  const [saved, setSaved] = useState<{ recipe: RecipeData; sha?: string }>({ recipe: file.recipe });
  const [draft, setDraft] = useState(file.recipe);
  const [busy, setBusy] = useState(false);
  const [askForToken, setAskForToken] = useState(false);
  const [message, setMessage] = useState('');

  const recipe = tidyRecipe(draft);
  const changed = JSON.stringify(recipe) !== JSON.stringify(saved.recipe);

  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  /** Runs an action that needs the token, asking for one if it is missing or rejected. */
  const withToken = async (action: (token: string) => Promise<void>) => {
    setMessage('');
    const token = localStorage.getItem(tokenKey);
    if (!token) return setAskForToken(true);
    setBusy(true);
    try {
      await action(token);
    } catch (error) {
      setMessage((error as Error).message);
      if (error instanceof GitHubError && error.tokenRejected) setAskForToken(true);
    } finally {
      setBusy(false);
    }
  };

  const edit = () => {
    return withToken(async (token) => {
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
    return withToken(async (token) => {
      const fileName = name || toFileName(recipe.title);
      await saveRecipe(fileName, recipe, saved.sha, describeChange(), token);
      setName(fileName);
      setSaved({ ...saved, recipe });
      setDraft(recipe);
      setMode('read');
      setMessage('Gespeichert. In etwa einer Minute ist die Änderung für alle sichtbar.');
      document.title = recipe.title;
    });
  };

  const cancel = () => {
    if (changed && !confirm('Änderungen verwerfen?')) return;
    setDraft(saved.recipe);
    setMode('read');
    setAskForToken(false);
    setMessage('');
  };

  const submitToken = (token: string) => {
    localStorage.setItem(tokenKey, token);
    setAskForToken(false);
    if (mode === 'read') edit();
    else save();
  };

  const forgetToken = () => {
    localStorage.removeItem(tokenKey);
    setMessage('Das Token wurde aus diesem Browser entfernt.');
  };

  return (
    <main>
      <nav>
        <a href={homePath}>Alle Rezepte</a>
      </nav>
      {askForToken ? (
        <TokenForm onSubmit={submitToken} onCancel={() => setAskForToken(false)} />
      ) : (
        <div className="actions">
          {mode === 'read' && <button disabled={busy} onClick={edit}>Bearbeiten</button>}
          {mode !== 'read' && (
            <>
              <button disabled={busy || !changed || !toFileName(recipe.title)} onClick={save}>Speichern</button>
              {mode === 'edit' ? (
                <button disabled={busy} onClick={() => setMode('preview')}>Vorschau</button>
              ) : (
                <button disabled={busy} onClick={() => setMode('edit')}>Bearbeiten</button>
              )}
              {name && <button disabled={busy} onClick={cancel}>Abbrechen</button>}
            </>
          )}
        </div>
      )}
      <p role="status">{message}</p>
      {mode === 'edit' && !busy ? <Recipe recipe={draft} onChange={setDraft} /> : <Recipe recipe={recipe} />}
      {mode === 'edit' && <button disabled={busy} onClick={forgetToken}>Token vergessen</button>}
    </main>
  );
};
