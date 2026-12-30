import { useState } from 'react';
import type { Message } from './components/Notice';
import { GitHubError } from './github';

const storageKey = 'github-token';

export const getToken = (): string | null => localStorage.getItem(storageKey);

type Task = (token: string) => Promise<void>;

/** Runs tasks that need the GitHub token, and asks for one if it is missing or rejected. */
export const useToken = (setMessage: (message?: Message) => void) => {
  const [busy, setBusy] = useState(false);
  /** Set while asking for a token. */
  const [question, setQuestion] = useState<{ error?: string; retry: () => void }>();

  /** The page is busy meanwhile, unless the task runs in the background. */
  const runWithToken = async (task: Task, inBackground = false) => {
    const retry = () => runWithToken(task, inBackground);
    setMessage(undefined);
    const token = getToken();
    if (!token) return setQuestion({ retry });
    if (!inBackground) setBusy(true);
    try {
      await task(token);
    } catch (error) {
      const { message } = error as Error;
      if (error instanceof GitHubError && error.tokenRejected) setQuestion({ error: message, retry });
      else setMessage({ text: message, isError: true });
    } finally {
      if (!inBackground) setBusy(false);
    }
  };

  const forgetToken = () => {
    localStorage.removeItem(storageKey);
    setMessage({ text: 'Das Token wurde aus diesem Browser entfernt.' });
  };

  /** What the token dialog needs. Missing while there is nothing to ask. */
  const tokenDialog = question && {
    error: question.error,
    onSubmit: (token: string) => {
      localStorage.setItem(storageKey, token);
      setQuestion(undefined);
      question.retry();
    },
    onCancel: () => setQuestion(undefined),
  };

  return { busy, runWithToken, forgetToken, tokenDialog };
};
