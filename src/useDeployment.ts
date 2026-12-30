import { useRef, useState } from 'react';
import type { Message } from './components/Notice';
import { waitForDeployment } from './github';

interface Change {
  commit: string;
  /** Messages while the change is on its way, and once it is live. */
  pending: string;
  live: string;
  /** The page on which the change was made, and where to go from there once it is live. */
  path: string;
  nextPath: string;
}

export type Deployment = ReturnType<typeof useDeployment>;

/** Follows the deployment of the last change, and tells about it. */
export const useDeployment = () => {
  const [message, setMessage] = useState<Message>();
  /** Set once the last change is live, until the page shows it. */
  const [liveChange, setLiveChange] = useState<Change>();
  const lastChange = useRef<Change>(undefined);

  const follow = async (change: Change, token: string) => {
    const pending = { text: change.pending };
    lastChange.current = change;
    setLiveChange(undefined);
    setMessage(pending);
    const succeeded = await waitForDeployment(change.commit, token);
    if (lastChange.current !== change) return;
    if (succeeded) {
      // A closed message doesn't come back.
      setMessage((current) => (current === pending ? { text: change.live } : current));
      setLiveChange(change);
    }
    if (succeeded === false) {
      setMessage({
        text: 'Die Änderung ist gespeichert, aber die Website konnte nicht aktualisiert werden. Mehr dazu auf GitHub unter «Actions».',
        isError: true,
      });
    }
  };

  return {
    message,
    closeMessage: () => setMessage(undefined),
    follow,
    liveChange,
    clearLiveChange: () => setLiveChange(undefined),
  };
};
