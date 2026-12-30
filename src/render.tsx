import { renderToString } from 'react-dom/server';
import { type Assets, Document } from './components/Document';
import { ListPage } from './components/ListPage';
import { RecipePage } from './components/RecipePage';
import type { RecipeFile } from './recipe';

/** Renders every page of the site, as path → HTML. */
export const renderSite = (recipes: RecipeFile[], assets: Assets): Record<string, string> => {
  const pages = {
    'index.html': (
      <Document title="Rezepte" assets={assets}>
        <ListPage recipes={recipes} />
      </Document>
    ),
    ...Object.fromEntries(
      recipes.map((file) => [
        `rezept/${file.name}/index.html`,
        <Document title={file.recipe.title} assets={assets} file={file}>
          <RecipePage file={file} />
        </Document>,
      ]),
    ),
  };
  return Object.fromEntries(
    Object.entries(pages).map(([path, page]) => [path, `<!doctype html>${renderToString(page)}`]),
  );
};
