import type { ReactNode } from 'react';
import type { RecipeFile } from '../recipe';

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

/** The HTML document around every page. */
export const Document = ({ title, assets, file, children }: Props) => {
  return (
    <html lang="de">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <title>{title}</title>
        <link rel="stylesheet" href={import.meta.env.BASE_URL + assets.stylesheet} />
      </head>
      <body>
        <div id="root" data-recipe={file && JSON.stringify(file)}>
          {children}
        </div>
        {file && <script type="module" src={import.meta.env.BASE_URL + assets.script} />}
      </body>
    </html>
  );
};
