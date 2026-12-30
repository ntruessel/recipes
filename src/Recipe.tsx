import type { Recipe as RecipeData } from './recipe';

export function Recipe({ recipe }: { recipe: RecipeData }) {
  return (
    <article>
      <h1>{recipe.title}</h1>
      <h2>Zutaten</h2>
      <ul>
        {recipe.ingredients.map((ingredient, i) => (
          <li key={i}>{ingredient}</li>
        ))}
      </ul>
      {recipe.steps.length > 0 && (
        <>
          <h2>Zubereitung</h2>
          <ol>
            {recipe.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </>
      )}
    </article>
  );
}
