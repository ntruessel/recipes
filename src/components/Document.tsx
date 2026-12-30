import type { ReactNode } from 'react';
import type { Recipe } from '../recipe';

export interface Assets {
  stylesheet: string;
  script: string;
}

interface Props {
  title: string;
  assets: Assets;
  /** Handed to the client script. Pages without a recipe need no script. */
  recipe?: Recipe;
  children: ReactNode;
}

/** The HTML document around every page. */
export function Document({ title, assets, recipe, children }: Props) {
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
        <div id="root">{children}</div>
        {recipe && (
          <>
            <script
              id="recipe"
              type="application/json"
              // Escaping "<" keeps a text like "</script>" from ending the element.
              dangerouslySetInnerHTML={{ __html: JSON.stringify(recipe).replaceAll('<', '\\u003c') }}
            />
            <script type="module" src={import.meta.env.BASE_URL + assets.script} />
          </>
        )}
      </body>
    </html>
  );
}
