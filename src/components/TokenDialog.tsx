import { useEffect, useRef, useState } from 'react';
import { newTokenUrl, repositoryName } from '../github';

interface Props {
  /** Why the previous token didn't work. */
  error?: string;
  onSubmit: (token: string) => void;
  onCancel: () => void;
}

export const TokenDialog = ({ error, onSubmit, onCancel }: Props) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const [token, setToken] = useState('');

  useEffect(() => {
    dialog.current!.showModal();
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby="token-title" onClose={onCancel}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(token.trim());
        }}
      >
        <h2 id="token-title">GitHub-Token</h2>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <p>
          Zum Bearbeiten braucht es ein Token.{' '}
          <a href={newTokenUrl.href} target="_blank" rel="noreferrer">
            Token erstellen
          </a>
        </p>
        <p>
          Ändere dort «All repositories» zu <strong>«Only select repositories»</strong> und wähle{' '}
          <strong>{repositoryName}</strong>. Der Rest ist ausgefüllt. Das Token bleibt in diesem Browser gespeichert.
        </p>
        <label>
          Token
          <input type="password" required pattern=".*\S.*" value={token} onChange={(event) => setToken(event.target.value)} />
        </label>
        <div className="buttons">
          <button className="primary">Weiter</button>
          <button type="button" onClick={onCancel}>Abbrechen</button>
        </div>
      </form>
    </dialog>
  );
};
