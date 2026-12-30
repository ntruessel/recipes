import { assetPath } from '../urls';
import { App, type PageData } from './App';

export interface Assets {
  stylesheet: string;
  script: string;
}

interface Props {
  title: string;
  assets: Assets;
  /** Also handed to the client script. */
  data: PageData;
}

// Limits what the page may do, mainly to protect the GitHub token kept in the browser:
// only our own files are loaded, and besides them only the GitHub API is contacted.
const contentSecurityPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "connect-src 'self' https://api.github.com",
  "manifest-src 'self'",
  "worker-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

/** The HTML document around every page. */
export const Document = ({ title, assets, data }: Props) => {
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
        <div id="root" data-page={JSON.stringify(data)}>
          <App initialData={data} />
        </div>
        <script type="module" src={assetPath(assets.script)} />
      </body>
    </html>
  );
};
