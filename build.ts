// Builds the site: Vite bundles the assets, then React renders every page to an HTML file.
import { glob, mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname } from 'node:path';
import { build, createServer, type Rolldown } from 'vite';
import type { RecipeFile } from './src/recipe';

const { output } = (await build()) as Rolldown.RolldownOutput;
const assets = {
  stylesheet: output.find((file) => file.fileName.endsWith('.css'))!.fileName,
  script: output.find((file) => file.type === 'chunk' && file.isEntry)!.fileName,
};

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom' });
try {
  const { checkName, parseRecipe } = (await vite.ssrLoadModule('/src/recipe.ts')) as typeof import('./src/recipe');
  const { renderSite } = (await vite.ssrLoadModule('/src/render.tsx')) as typeof import('./src/render');

  const recipes: RecipeFile[] = [];
  for await (const path of glob('recipes/*.json')) {
    try {
      const name = basename(path, '.json');
      checkName(name);
      recipes.push({ name, recipe: parseRecipe(await readFile(path, 'utf8')) });
    } catch (error) {
      throw new Error(`${path}: ${(error as Error).message}`);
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
