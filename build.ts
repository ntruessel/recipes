// Builds the site: Vite bundles the assets, then React renders every page to an HTML file.
import { createHash } from 'node:crypto';
import { glob, mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname } from 'node:path';
import { build, createServer, type Rolldown } from 'vite';
import type { RecipeFile } from './src/recipe';

const { output } = (await build()) as Rolldown.RolldownOutput;
const findScript = (name: string) => output.find((file) => file.type === 'chunk' && file.name === name)!.fileName;
const assets = {
  stylesheet: output.find((file) => file.fileName.endsWith('.css'))!.fileName,
  script: findScript('client'),
  offlineScript: findScript('offline'),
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

// The service worker comes last, because it lists all the files above.
const files: string[] = [];
for await (const file of glob('**/*.*', { cwd: 'dist' })) files.push(file);
files.sort();

const hash = createHash('sha256');
for (const file of files) hash.update(file).update(await readFile(`dist/${file}`));
const site = {
  version: hash.digest('hex').slice(0, 16),
  // Pages are requested by their folder: "hummus/index.html" is at "./hummus/".
  paths: files.map((file) => `./${file.replace(/index\.html$/, '')}`),
};
await build({
  configFile: false,
  define: { site: JSON.stringify(site) },
  publicDir: false,
  build: {
    emptyOutDir: false,
    rolldownOptions: { input: 'src/serviceWorker.ts', output: { entryFileNames: 'service-worker.js' } },
  },
});
