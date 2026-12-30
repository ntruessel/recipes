import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { Recipe } from './Recipe';
import { parseRecipe } from './recipe';

const home = import.meta.env.BASE_URL;

/** Turns recipe files (name without extension → YAML) into the pages of the site. */
export function renderPages(files: Record<string, string>) {
  const recipes = Object.entries(files)
    .map(([name, yaml]) => {
      try {
        return { name, recipe: parseRecipe(yaml) };
      } catch (error) {
        throw new Error(`recipes/${name}.yaml: ${(error as Error).message}`);
      }
    })
    .sort((a, b) => a.recipe.title.localeCompare(b.recipe.title, 'de'));

  return [
    page('', 'Rezepte', (
      <main>
        <h1>Rezepte</h1>
        <ul className="recipes">
          {recipes.map(({ name, recipe }) => (
            <li key={name}>
              <a href={`${home}rezept/${encodeURIComponent(name)}/`}>{recipe.title}</a>
            </li>
          ))}
        </ul>
      </main>
    )),
    ...recipes.map(({ name, recipe }) =>
      page(`rezept/${name}/`, recipe.title, (
        <main>
          <nav>
            <a href={home}>Alle Rezepte</a>
          </nav>
          <Recipe recipe={recipe} />
        </main>
      )),
    ),
  ];
}

function page(path: string, title: string, body: ReactNode) {
  return { path, title: renderToString(<title>{title}</title>), body: renderToString(body) };
}
