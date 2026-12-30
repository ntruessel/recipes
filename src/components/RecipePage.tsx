import { useEffect, useState } from 'react';
import { type Recipe as RecipeData, tidyRecipe } from '../recipe';
import { Recipe } from './Recipe';

export function RecipePage({ recipe }: { recipe: RecipeData }) {
  const [mode, setMode] = useState<'read' | 'edit' | 'preview'>('read');
  const [draft, setDraft] = useState(recipe);
  const changed = JSON.stringify(tidyRecipe(draft)) !== JSON.stringify(recipe);

  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  function cancel() {
    if (changed && !confirm('Änderungen verwerfen?')) return;
    setDraft(recipe);
    setMode('read');
  }

  return (
    <main>
      <nav>
        <a href={import.meta.env.BASE_URL}>Alle Rezepte</a>
        <div className="actions">
          {mode === 'edit' ? (
            <button onClick={() => setMode('preview')}>Vorschau</button>
          ) : (
            <button onClick={() => setMode('edit')}>Bearbeiten</button>
          )}
          {mode !== 'read' && <button onClick={cancel}>Abbrechen</button>}
        </div>
      </nav>
      {mode === 'edit' ? <Recipe recipe={draft} onChange={setDraft} /> : <Recipe recipe={tidyRecipe(draft)} />}
    </main>
  );
}
