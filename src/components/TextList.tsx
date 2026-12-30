import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { EditableText } from './EditableText';

interface Props {
  title: string;
  /** Describes a single entry, e.g. "Zutat". */
  entryLabel: string;
  entries: string[];
  ordered?: boolean;
  /** Makes the entries editable. */
  onChange?: (entries: string[]) => void;
}

/** A titled list of texts. Shows nothing if there are none, unless it is editable. */
export const TextList = ({ title, entryLabel, entries, ordered = false, onChange }: Props) => {
  const section = useRef<HTMLElement>(null);

  if (entries.length === 0 && !onChange) return null;

  const rows = entries.length === 0 ? [''] : entries;
  const List = ordered ? 'ol' : 'ul';

  const findInput = (index: number) => section.current!.querySelectorAll('textarea')[index];

  /** Line breaks, typed or pasted, split an entry into several. */
  const edit = (index: number, value: string, cursor: number) => {
    flushSync(() => onChange?.(rows.toSpliced(index, 1, ...value.split('\n'))));
    if (!value.includes('\n')) return;
    const beforeCursor = value.slice(0, cursor).split('\n');
    const input = findInput(index + beforeCursor.length - 1);
    const position = beforeCursor.at(-1)!.length;
    input.focus();
    input.setSelectionRange(position, position);
  };

  /** The opposite of a line break: joins an entry with the previous one. An empty entry just disappears. */
  const join = (index: number) => {
    if (index === 0 && rows[0] !== '') return;
    const target = Math.max(index - 1, 0);
    const beforeCursor = index === 0 ? '' : rows[target];
    const joined = index === 0 ? [] : [beforeCursor + rows[index]];
    const input = findInput(target);
    // Moves the focus before the entry disappears, so that the on-screen keyboard stays open.
    input.focus();
    flushSync(() => onChange?.([...rows.slice(0, target), ...joined, ...rows.slice(index + 1)]));
    input.setSelectionRange(beforeCursor.length, beforeCursor.length);
  };

  return (
    <section ref={section}>
      <h2>{title}</h2>
      <List>
        {rows.map((entry, i) => (
          <li key={i}>
            <EditableText
              value={entry}
              label={`${entryLabel} ${i + 1}`}
              onChange={onChange && ((value, cursor) => edit(i, value, cursor))}
              onBackspaceAtStart={() => join(i)}
            />
          </li>
        ))}
      </List>
    </section>
  );
};
