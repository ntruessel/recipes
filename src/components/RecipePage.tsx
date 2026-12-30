import type { Recipe as RecipeData } from '../recipe';
import { Recipe } from './Recipe';

export function RecipePage({ recipe }: { recipe: RecipeData }) {
  return (
    <main>
      <nav>
        <a href={import.meta.env.BASE_URL}>Alle Rezepte</a>
      </nav>
      <Recipe recipe={recipe} />
    </main>
  );
}
