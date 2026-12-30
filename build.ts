// Builds the site: Vite bundles the assets, then every page is rendered to an HTML file.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { build, createServer } from 'vite';

await build();
const template = await readFile('dist/index.html', 'utf8');

const files: Record<string, string> = {};
for (const file of await readdir('recipes')) {
  if (file.endsWith('.yaml')) {
    files[file.slice(0, -'.yaml'.length)] = await readFile(`recipes/${file}`, 'utf8');
  }
}

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom' });
try {
  const { renderPages } = (await vite.ssrLoadModule('/src/pages.tsx')) as typeof import('./src/pages');
  for (const page of renderPages(files)) {
    const html = template
      .replace(/<title>.*<\/title>/, () => page.title)
      .replace('<div id="root"></div>', () => `<div id="root">${page.body}</div>`);
    await mkdir(`dist/${page.path}`, { recursive: true });
    await writeFile(`dist/${page.path}index.html`, html);
  }
} finally {
  await vite.close();
}
