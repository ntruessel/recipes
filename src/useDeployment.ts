import { useEffect, useState } from 'react';
import type { Message } from './components/Notice';
import { type DeploymentResult, waitForDeployment } from './github';
import { getToken } from './useToken';

// Kept per tab, so that the message stays when moving to another page.
const storageKey = 'deployment';

interface Change {
  commit: string;
  /** Messages while the change is on its way, and once it is live. */
  pending: string;
  live: string;
  /** Where to go from the current page once the change is live. The same page if it still exists. */
  nextPath: string;
}

interface Deployment extends Change {
  state: 'pending' | DeploymentResult;
  savedAt: number;
  /** The page on which the change was saved. */
  savedOn: string;
  closed: boolean;
}

/**
 * Follows the deployment of the last change, on whichever page the user is by then.
 * Once it is live, the page reloads as soon as it is idle.
 */
export const useDeployment = (idle: boolean) => {
  const [deployment, setDeployment] = useState<Deployment>();
  const [outdated, setOutdated] = useState(false);

  const update = (next: Deployment) => {
    sessionStorage.setItem(storageKey, JSON.stringify(next));
    setDeployment(next);
  };

  useEffect(() => {
    setDeployment(readDeployment());
  }, []);

  useEffect(() => {
    // "Back" may restore a page as it was left, although the site has changed since.
    const refresh = ({ persisted }: PageTransitionEvent) => {
      const stored = readDeployment();
      if (!persisted || JSON.stringify(stored) === JSON.stringify(deployment)) return;
      setDeployment(stored);
      setOutdated(true);
    };
    window.addEventListener('pageshow', refresh);
    return () => window.removeEventListener('pageshow', refresh);
  }, [deployment]);

  useEffect(() => {
    if (deployment?.state !== 'pending') return;
    const { commit, savedAt } = deployment;
    const controller = new AbortController();
    const follow = async () => {
      const state = await waitForDeployment(commit, savedAt, getToken(), controller.signal);
      const current = readDeployment();
      if (controller.signal.aborted || current?.commit !== commit) return;
      // A failure is shown even if the first message was closed.
      update({ ...current, state, closed: current.closed && state !== 'failed' });
      if (state === 'live') setOutdated(true);
    };
    follow();
    return () => controller.abort();
  }, [deployment?.commit, deployment?.state]);

  useEffect(() => {
    if (!outdated || !idle) return;
    const moved = deployment?.state === 'live' && deployment.savedOn === location.pathname;
    if (moved && deployment.nextPath !== location.pathname) location.replace(deployment.nextPath);
    else location.reload();
  }, [outdated, idle]);

  return {
    deploymentMessage: deployment && !deployment.closed ? describe(deployment) : undefined,
    closeDeploymentMessage: () => deployment && update({ ...deployment, closed: true }),
    followDeployment: (change: Change) =>
      update({ ...change, state: 'pending', savedAt: Date.now(), savedOn: location.pathname, closed: false }),
  };
};

const readDeployment = (): Deployment | undefined => {
  const stored = sessionStorage.getItem(storageKey);
  return stored ? JSON.parse(stored) : undefined;
};

const describe = ({ state, pending, live }: Deployment): Message => {
  switch (state) {
    case 'pending':
      return { text: pending };
    case 'live':
      return { text: live };
    case 'failed':
      return {
        text: 'Die Änderung ist gespeichert, aber die Website konnte nicht aktualisiert werden. Mehr dazu auf GitHub unter «Actions».',
        isError: true,
      };
    case 'unknown':
      return { text: 'Die Änderung ist gespeichert. Ob sie schon sichtbar ist, liess sich nicht feststellen.' };
  }
};
