import type { ReactNode } from 'react';

interface Props {
  title: string;
  stylesheet: string;
  children: ReactNode;
}

/** The HTML document around every page. */
export function Document({ title, stylesheet, children }: Props) {
  return (
    <html lang="de">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <title>{title}</title>
        <link rel="stylesheet" href={stylesheet} />
      </head>
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  );
}
