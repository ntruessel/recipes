export interface Message {
  text: string;
  isError?: boolean;
}

/** A message that stays until it is closed. */
export const Notice = ({ message, onClose }: { message: Message; onClose: () => void }) => {
  return (
    <p className={message.isError ? 'message error' : 'message'}>
      {message.text}
      <button className="quiet close" aria-label="Schliessen" onClick={onClose}>
        ×
      </button>
    </p>
  );
};
