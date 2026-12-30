export interface Message {
  text: string;
  isError?: boolean;
}

/** Shows a message, if there is one, until it is closed. */
export const Notice = ({ message, onClose }: { message?: Message; onClose: () => void }) => {
  return (
    <div role="status">
      {message && (
        <p className={message.isError ? 'message error' : 'message'}>
          {message.text}
          <button className="quiet close" aria-label="Schliessen" onClick={onClose}>
            ×
          </button>
        </p>
      )}
    </div>
  );
};
