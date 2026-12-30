import type { ReactNode } from 'react';
import type { RecipeFile } from '../recipe';
import { assetPath } from '../urls';

export interface Assets {
  stylesheet: string;
  script: string;
}

interface Props {
  title: string;
  assets: Assets;
  /** Handed to the client script. Pages without a recipe need no script. */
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
        <link rel="stylesheet" href={assetPath(assets.stylesheet)} />
      </head>
      <body>
        <div id="root" data-recipe={file && JSON.stringify(file)}>
          {children}
        </div>
        {file && <script type="module" src={assetPath(assets.script)} />}
      </body>
    </html>
  );
};
