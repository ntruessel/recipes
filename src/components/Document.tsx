import type { ReactNode } from 'react';
import type { RecipeFile } from '../recipe';
import { assetPath } from '../urls';

export interface Assets {
  stylesheet: string;
  script: string;
  offlineScript: string;
}

interface Props {
  title: string;
  assets: Assets;
  /** Handed to the client script, which pages without a recipe don't need. */
  file?: RecipeFile;
  children: ReactNode;
}

// Limits what the page may do, mainly to protect the GitHub token kept in the browser:
// only our own files are loaded, and only the GitHub API is contacted.
const contentSecurityPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  'connect-src https://api.github.com',
  "manifest-src 'self'",
  "worker-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

/** The HTML document around every page. */
export const Document = ({ title, assets, file, children }: Props) => {
  return (
    <html lang="de">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy} />
        <meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content" />
        <meta name="color-scheme" content="light dark" />
        <title>{title}</title>
        <meta name="theme-color" content="#fbfcfa" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#151a17" media="(prefers-color-scheme: dark)" />
        <link rel="stylesheet" href={assetPath(assets.stylesheet)} />
        <link rel="manifest" href={assetPath('manifest.webmanifest')} />
        <link rel="icon" href={assetPath('icons/icon.svg')} type="image/svg+xml" />
        <link rel="apple-touch-icon" href={assetPath('icons/maskable-512.png')} />
      </head>
      <body>
        <div id="root" data-recipe={file && JSON.stringify(file)}>
          {children}
        </div>
        <script type="module" src={assetPath(assets.offlineScript)} />
        {file && <script type="module" src={assetPath(assets.script)} />}
      </body>
    </html>
  );
};
