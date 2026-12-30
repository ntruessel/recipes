import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { Document } from './components/Document';
import { ListPage } from './components/ListPage';
import { RecipePage } from './components/RecipePage';
import type { RecipeFile } from './recipe';

/** Renders every page of the site, as path → HTML. */
export function renderSite(recipes: RecipeFile[], stylesheet: string): Record<string, string> {
  const render = (title: string, page: ReactNode) =>
    `<!doctype html>${renderToString(
      <Document title={title} stylesheet={import.meta.env.BASE_URL + stylesheet}>
        {page}
      </Document>,
    )}`;

  const pages: Record<string, string> = { 'index.html': render('Rezepte', <ListPage recipes={recipes} />) };
  for (const { name, recipe } of recipes) {
    pages[`rezept/${name}/index.html`] = render(recipe.title, <RecipePage recipe={recipe} />);
  }
  return pages;
}
