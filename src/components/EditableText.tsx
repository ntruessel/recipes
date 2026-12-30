interface Props {
  value: string;
  label: string;
  /** Makes the text editable. */
  onChange?: (value: string, cursor: number) => void;
  /** Backspace was pressed with nothing before the cursor to delete. */
  onBackspaceAtStart?: () => void;
}

/** Plain text, or an input that looks the same. */
export const EditableText = ({ value, label, onChange, onBackspaceAtStart }: Props) => {
  if (!onChange) return value;
  return (
    <textarea
      rows={1}
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={({ target }) => onChange(target.value, target.selectionStart)}
      onKeyDown={(event) => {
        // The end of the selection is 0 only if the cursor is at the start and nothing is selected.
        if (event.key !== 'Backspace' || event.currentTarget.selectionEnd !== 0 || !onBackspaceAtStart) return;
        event.preventDefault();
        onBackspaceAtStart();
      }}
    />
  );
};
