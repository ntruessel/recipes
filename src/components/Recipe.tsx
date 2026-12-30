import type { Recipe as RecipeData } from '../recipe';
import { TextList } from './TextList';

export function Recipe({ recipe }: { recipe: RecipeData }) {
  return (
    <article>
      <h1>{recipe.title}</h1>
      <TextList title="Zutaten" entries={recipe.ingredients} />
      <TextList title="Zubereitung" entries={recipe.steps} ordered />
    </article>
  );
}
