import type { RecipeFile } from '../recipe';

export const ListPage = ({ recipes }: { recipes: RecipeFile[] }) => {
  return (
    <main>
      <h1>Rezepte</h1>
      <a className="new" href={`${import.meta.env.BASE_URL}new/`}>
        Neues Rezept
      </a>
      <ul className="recipes">
        {recipes.map(({ name, recipe }) => (
          <li key={name}>
            <a href={`${import.meta.env.BASE_URL}recipe/${encodeURIComponent(name)}/`}>{recipe.title}</a>
          </li>
        ))}
      </ul>
    </main>
  );
};
