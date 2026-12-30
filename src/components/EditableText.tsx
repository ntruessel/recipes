interface Props {
  value: string;
  label: string;
  /** Makes the text editable. */
  onChange?: (value: string, cursor: number) => void;
}

/** Plain text, or an input that looks the same. */
export const EditableText = ({ value, label, onChange }: Props) => {
  if (!onChange) return value;
  return (
    <textarea
      rows={1}
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={({ target }) => onChange(target.value, target.selectionStart)}
    />
  );
};
