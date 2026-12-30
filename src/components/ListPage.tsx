import type { RecipeFile } from '../recipe';
import { newRecipePath, recipePath } from '../urls';

export const ListPage = ({ recipes }: { recipes: RecipeFile[] }) => {
  return (
    <main>
      <h1>Rezepte</h1>
      <a className="new" href={newRecipePath}>
        Neues Rezept
      </a>
      <ul className="recipes">
        {recipes.map(({ name, recipe }) => (
          <li key={name}>
            <a href={recipePath(name)}>{recipe.title}</a>
          </li>
        ))}
      </ul>
    </main>
  );
};
