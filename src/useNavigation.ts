import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import type { PageData } from './components/App';

/**
 * Moves between pages without leaving the React app, so that its state survives.
 * Links stay ordinary links: browsers without the Navigation API just load the pages.
 */
export const useNavigation = (initialData: PageData, unsaved: boolean) => {
  const [page, setPage] = useState({ data: initialData, visit: 0 });

  useEffect(() => {
    const navigate = (event: NavigateEvent) => {
      if (!event.canIntercept || event.hashChange || event.navigationType === 'reload') return;
      if (unsaved && event.cancelable && !confirm('Änderungen verwerfen?')) return event.preventDefault();

      const refreshing = event.destination.url === location.href;
      const handler = async () => {
        try {
          const data = await loadPage(event.destination.url, event.signal);
          // The browser sets the scroll position right after this, so the page has to be there already.
          flushSync(() => setPage(({ visit }) => ({ data, visit: visit + 1 })));
        } catch {
          // The address has changed already. Let the browser load it, or show why it can't.
          if (!event.signal.aborted) location.reload();
        }
      };
      event.intercept(refreshing ? { handler, scroll: 'manual', focusReset: 'manual' } : { handler });
    };
    window.navigation?.addEventListener('navigate', navigate);
    return () => window.navigation?.removeEventListener('navigate', navigate);
  }, [unsaved]);

  return page;
};

/** Replaces the current page, or loads it again. */
export const goTo = (path: string) => {
  if (window.navigation) window.navigation.navigate(path, { history: 'replace' });
  else location.replace(path);
};

/** Takes the data of a page from its HTML file. */
const loadPage = async (url: string, signal: AbortSignal): Promise<PageData> => {
  const response = await fetch(url, { cache: 'no-cache', signal });
  if (!response.ok) throw new Error(`Page not available: ${response.status}`);
  const next = new DOMParser().parseFromString(await response.text(), 'text/html');
  if (findScript(next) !== findScript(document)) throw new Error('The page needs a newer version of the app.');
  const data = JSON.parse(next.getElementById('root')!.dataset.page!);
  signal.throwIfAborted();
  document.title = next.title;
  return data;
};

const findScript = (page: Document) => page.querySelector('script[src]')?.getAttribute('src');
