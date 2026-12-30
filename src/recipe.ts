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
  return {
    title: data.title,
    ingredients: textList(data.ingredients, 'Zutaten'),
    steps: textList(data.steps, 'Zubereitung'),
  };
}

function textList(value: unknown, label: string): string[] {
  const list = value ?? [];
  if (!Array.isArray(list) || list.some((entry) => typeof entry !== 'string')) {
    throw new Error(`${label}: Jeder Eintrag muss Text sein. Einträge mit Doppelpunkt brauchen Anführungszeichen.`);
  }
  return list;
}
