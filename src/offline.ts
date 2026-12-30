// Loaded on every page: makes the site available offline.
import { serviceWorkerPath } from './urls';

// Missing in some private windows, and on addresses without HTTPS.
navigator.serviceWorker?.register(serviceWorkerPath);
