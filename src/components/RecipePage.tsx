import { useEffect, useState } from 'react';
import { checkToken, commitRecipe, loadRecipe, waitForDeployment } from '../github';
import { checkName, type Recipe as RecipeData, type RecipeFile, tidyRecipe, toFileName } from '../recipe';
import { homePath } from '../urls';
import { useToken } from '../useToken';
import { type Message, Notice } from './Notice';
import { Recipe } from './Recipe';
import { TokenDialog } from './TokenDialog';

export const RecipePage = ({ file }: { file: RecipeFile }) => {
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

  /** Shows that a change is saved, and updates the message once the change is live. */
  const announce = async (commit: string, token: string, pending: Message, live: Message) => {
    setMessage(pending);
    const succeeded = await waitForDeployment(commit, token);
    // Leaves the message alone if it was closed or replaced meanwhile.
    if (succeeded) setMessage((current) => (current === pending ? live : current));
    if (succeeded === false) {
      setMessage({
        text: 'Die Änderung ist gespeichert, aber die Website konnte nicht aktualisiert werden. Mehr dazu auf GitHub unter «Actions».',
        isError: true,
      });
    }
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
      document.title = recipe.title;
      const [pending, live] =
        next.name === name
          ? [
              'Gespeichert. In etwa einer Minute ist die Änderung für alle sichtbar.',
              'Gespeichert. Die Änderung ist jetzt für alle sichtbar.',
            ]
          : [
              'Gespeichert. In etwa einer Minute erscheint das Rezept unter seiner neuen Adresse in der Liste.',
              'Gespeichert. Das Rezept ist jetzt unter seiner neuen Adresse in der Liste.',
            ];
      announce(commit, token, { text: pending }, { text: live });
    });
  };

  const remove = () => {
    if (!confirm(`«${saved.recipe.title}» löschen?`)) return;
    return runWithToken(async (token) => {
      const commit = await commitRecipe({ previous, message: `${saved.recipe.title} löschen` }, token);
      setDraft(saved.recipe);
      setMode('deleted');
      announce(
        commit,
        token,
        { text: `«${saved.recipe.title}» wurde gelöscht und verschwindet in etwa einer Minute aus der Liste.` },
        { text: `«${saved.recipe.title}» wurde gelöscht und ist nicht mehr in der Liste.` },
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
        <div role="status">{message && <Notice message={message} onClose={() => setMessage(undefined)} />}</div>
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
