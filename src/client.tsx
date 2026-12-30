// Takes over the pre-rendered page in the browser, and makes the site available offline.
import { hydrateRoot } from 'react-dom/client';
import { App } from './components/App';
import { serviceWorkerPath } from './urls';

// Missing in some private windows, and on addresses without HTTPS.
navigator.serviceWorker?.register(serviceWorkerPath);

const root = document.getElementById('root')!;
hydrateRoot(root, <App initialData={JSON.parse(root.dataset.page!)} />);
