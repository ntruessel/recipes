import { renderToString } from 'react-dom/server';
import { type Assets, Document } from './components/Document';
import { ListPage } from './components/ListPage';
import { RecipePage } from './components/RecipePage';
import type { RecipeFile } from './recipe';

/** Renders every page of the site, as path → HTML. */
export function renderSite(recipes: RecipeFile[], assets: Assets): Record<string, string> {
  const pages = {
    'index.html': (
      <Document title="Rezepte" assets={assets}>
        <ListPage recipes={recipes} />
      </Document>
    ),
    ...Object.fromEntries(
      recipes.map(({ name, recipe }) => [
        `rezept/${name}/index.html`,
        <Document title={recipe.title} assets={assets} recipe={recipe}>
          <RecipePage recipe={recipe} />
        </Document>,
      ]),
    ),
  };
  return Object.fromEntries(
    Object.entries(pages).map(([path, page]) => [path, `<!doctype html>${renderToString(page)}`]),
  );
}
