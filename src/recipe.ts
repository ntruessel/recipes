import { parse } from 'yaml';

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

export function parseRecipe(yaml: string): Recipe {
  const data = parse(yaml);
  if (typeof data?.title !== 'string' || !data.title.trim()) throw new Error('Titel fehlt.');
  return tidyRecipe({
    title: data.title,
    ingredients: textList(data.ingredients, 'Zutaten'),
    steps: textList(data.steps, 'Zubereitung'),
  });
}

/** Removes surrounding spaces and empty entries. */
export function tidyRecipe({ title, ingredients, steps }: Recipe): Recipe {
  const tidyList = (list: string[]) => list.map((entry) => entry.trim()).filter(Boolean);
  return { title: title.trim(), ingredients: tidyList(ingredients), steps: tidyList(steps) };
}

function textList(value: unknown, label: string): string[] {
  const list = value ?? [];
  if (!Array.isArray(list) || list.some((entry) => typeof entry !== 'string')) {
    throw new Error(`${label}: Jeder Eintrag muss Text sein. Einträge mit Doppelpunkt brauchen Anführungszeichen.`);
  }
  return list;
}
