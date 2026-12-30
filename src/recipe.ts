export interface Recipe {
  title: string;
  ingredients: string[];
  steps: string[];
}

export interface RecipeFile {
  /** File name without extension. Empty for a recipe that doesn't exist yet. */
  name: string;
  recipe: Recipe;
}

export const parseRecipe = (json: string): Recipe => {
  const data = JSON.parse(json);
  if (typeof data?.title !== 'string' || !data.title.trim()) throw new Error('Titel fehlt.');
  return tidyRecipe({
    title: data.title,
    ingredients: textList(data.ingredients, 'Zutaten'),
    steps: textList(data.steps, 'Zubereitung'),
  });
};

export const stringifyRecipe = (recipe: Recipe): string => `${JSON.stringify(recipe, null, 2)}\n`;

/** Derives a file name from a title: "Süsse Brötchen" → "suesse-broetchen". */
export const toFileName = (title: string): string =>
  title
    .toLowerCase()
    .replaceAll('ä', 'ae')
    .replaceAll('ö', 'oe')
    .replaceAll('ü', 'ue')
    .replaceAll('ß', 'ss')
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Recipes share the top level of the site with the page for new recipes. */
export const checkName = (name: string) => {
  if (name === 'new') throw new Error('Ein Rezept kann nicht «new» heissen. Wähle einen anderen Titel.');
};

/** Removes surrounding spaces and empty entries. */
export const tidyRecipe = ({ title, ingredients, steps }: Recipe): Recipe => {
  return { title: title.trim(), ingredients: tidyList(ingredients), steps: tidyList(steps) };
};

const tidyList = (list: string[]): string[] => list.map((entry) => entry.trim()).filter(Boolean);

const textList = (value: unknown, label: string): string[] => {
  const list = value ?? [];
  if (!Array.isArray(list) || list.some((entry) => typeof entry !== 'string')) {
    throw new Error(`${label}: Jeder Eintrag muss Text sein.`);
  }
  return list;
};
