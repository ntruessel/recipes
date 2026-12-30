import type { RecipeFile } from '../recipe';

export const ListPage = ({ recipes }: { recipes: RecipeFile[] }) => {
  return (
    <main>
      <h1>Rezepte</h1>
      <ul className="recipes">
        {recipes.map(({ name, recipe }) => (
          <li key={name}>
            <a href={`${import.meta.env.BASE_URL}rezept/${encodeURIComponent(name)}/`}>{recipe.title}</a>
          </li>
        ))}
      </ul>
    </main>
  );
};
