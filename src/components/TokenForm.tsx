import { useState } from 'react';
import { newTokenUrl, repositoryName } from '../github';

interface Props {
  onSubmit: (token: string) => void;
  onCancel: () => void;
}

export const TokenForm = ({ onSubmit, onCancel }: Props) => {
  const [token, setToken] = useState('');
  return (
    <form
      className="token"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(token.trim());
      }}
    >
      <p>
        Zum Bearbeiten braucht es ein GitHub-Token.{' '}
        <a href={newTokenUrl.href} target="_blank" rel="noreferrer">
          Token erstellen
        </a>
      </p>
      <p>
        Wähle dort unter «Repository access» nur <strong>{repositoryName}</strong>. Der Rest ist ausgefüllt. Das Token
        bleibt in diesem Browser gespeichert.
      </p>
      <label>
        Token
        <input type="password" required pattern=".*\S.*" value={token} onChange={(event) => setToken(event.target.value)} />
      </label>
      <div className="actions">
        <button>Weiter</button>
        <button type="button" onClick={onCancel}>
          Abbrechen
        </button>
      </div>
    </form>
  );
};
