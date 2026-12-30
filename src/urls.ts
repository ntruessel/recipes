/** Resolves a path within the site. Links leave out the origin, so that they work on any domain. */
const sitePath = (path: string): string => {
  const base = new URL(import.meta.env.BASE_URL, 'http://localhost');
  return new URL(path, base).pathname;
};

export const homePath = sitePath('.');
export const newRecipePath = sitePath('new/');
export const recipePath = (name: string): string => sitePath(`${name}/`);
export const assetPath = (fileName: string): string => sitePath(fileName);
export const serviceWorkerPath = sitePath('service-worker.js');
