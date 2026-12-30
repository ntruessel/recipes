import { renderToString } from 'react-dom/server';
import { type Assets, Document } from './components/Document';
import type { RecipeFile } from './recipe';

const newRecipe: RecipeFile = { name: '', recipe: { title: '', ingredients: [], steps: [] } };

/** Renders every page of the site, as path → HTML. */
export const renderSite = (recipes: RecipeFile[], assets: Assets): Record<string, string> => {
  const pages = {
    'index.html': (
      <Document
        title="Rezepte"
        assets={assets}
        data={{ recipes: recipes.map(({ name, recipe }) => ({ name, title: recipe.title })) }}
      />
    ),
    'new/index.html': <Document title="Neues Rezept" assets={assets} data={{ file: newRecipe }} />,
    ...Object.fromEntries(
      recipes.map((file) => [
        `${file.name}/index.html`,
        <Document title={file.recipe.title} assets={assets} data={{ file }} />,
      ]),
    ),
  };
  return Object.fromEntries(
    Object.entries(pages).map(([path, page]) => [path, `<!doctype html>${renderToString(page)}`]),
  );
};
