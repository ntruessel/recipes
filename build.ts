// Builds the site: Vite bundles the assets, then React renders every page to an HTML file.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { build, createServer, type Rolldown } from 'vite';
import type { RecipeFile } from './src/recipe';

const { output } = (await build()) as Rolldown.RolldownOutput;
const assets = {
  stylesheet: output.find((file) => file.fileName.endsWith('.css'))!.fileName,
  script: output.find((file) => file.type === 'chunk' && file.isEntry)!.fileName,
};

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom' });
try {
  const { parseRecipe } = (await vite.ssrLoadModule('/src/recipe.ts')) as typeof import('./src/recipe');
  const { renderSite } = (await vite.ssrLoadModule('/src/render.tsx')) as typeof import('./src/render');

  const recipes: RecipeFile[] = [];
  for (const file of await readdir('recipes')) {
    if (!file.endsWith('.json')) continue;
    try {
      recipes.push({ name: file.slice(0, -'.json'.length), recipe: parseRecipe(await readFile(`recipes/${file}`, 'utf8')) });
    } catch (error) {
      throw new Error(`recipes/${file}: ${(error as Error).message}`);
    }
  }
  recipes.sort((a, b) => a.recipe.title.localeCompare(b.recipe.title, 'de'));

  for (const [path, html] of Object.entries(renderSite(recipes, assets))) {
    await mkdir(dirname(`dist/${path}`), { recursive: true });
    await writeFile(`dist/${path}`, html);
  }
} finally {
  await vite.close();
}
