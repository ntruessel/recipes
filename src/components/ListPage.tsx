import type { RecipeFile } from '../recipe';
import { newRecipePath, recipePath } from '../urls';

export const ListPage = ({ recipes }: { recipes: RecipeFile[] }) => {
  return (
    <main>
      <h1>Rezepte</h1>
      <ul className="recipes">
        {recipes.map(({ name, recipe }) => (
          <li key={name}>
            <a href={recipePath(name)}>{recipe.title}</a>
          </li>
        ))}
        <li className="new">
          <a href={newRecipePath}>+ Neues Rezept</a>
        </li>
      </ul>
    </main>
  );
};
