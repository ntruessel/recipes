export interface Recipe {
  title: string;
  ingredients: string[];
  steps: string[];
}

export interface RecipeFile {
  /** File name without extension. */
  name: string;
  recipe: Recipe;
}

export function parseRecipe(json: string): Recipe {
  const data = JSON.parse(json);
  if (typeof data?.title !== 'string' || !data.title.trim()) throw new Error('Titel fehlt.');
  return tidyRecipe({
    title: data.title,
    ingredients: textList(data.ingredients, 'Zutaten'),
    steps: textList(data.steps, 'Zubereitung'),
  });
}

export function stringifyRecipe(recipe: Recipe): string {
  return `${JSON.stringify(recipe, null, 2)}\n`;
}

/** Removes surrounding spaces and empty entries. */
export function tidyRecipe({ title, ingredients, steps }: Recipe): Recipe {
  return { title: title.trim(), ingredients: tidyList(ingredients), steps: tidyList(steps) };
}

function tidyList(list: string[]): string[] {
  return list.map((entry) => entry.trim()).filter(Boolean);
}

function textList(value: unknown, label: string): string[] {
  const list = value ?? [];
  if (!Array.isArray(list) || list.some((entry) => typeof entry !== 'string')) {
    throw new Error(`${label}: Jeder Eintrag muss Text sein.`);
  }
  return list;
}
