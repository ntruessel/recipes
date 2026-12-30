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

  const focus = (index: number, position: number) => {
    const input = section.current!.querySelectorAll('textarea')[index];
    input.focus();
    input.setSelectionRange(position, position);
  };

  /** Line breaks, typed or pasted, split an entry into several. */
  const edit = (index: number, value: string, cursor: number) => {
    flushSync(() => onChange?.(rows.toSpliced(index, 1, ...value.split('\n'))));
    if (!value.includes('\n')) return;
    const beforeCursor = value.slice(0, cursor).split('\n');
    focus(index + beforeCursor.length - 1, beforeCursor.at(-1)!.length);
  };

  /** The opposite of a line break: joins an entry with the previous one. */
  const join = (index: number) => {
    const previous = rows[index - 1];
    // Moves the focus before the entry disappears, so that the on-screen keyboard stays open.
    focus(index - 1, previous.length);
    flushSync(() => onChange?.(rows.toSpliced(index - 1, 2, previous + rows[index])));
    focus(index - 1, previous.length);
  };

  /** The first entry has none to join, but disappears if it is empty. */
  const removeFirst = () => {
    if (rows[0] !== '') return;
    flushSync(() => onChange?.(rows.slice(1)));
    focus(0, 0);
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
              onBackspaceAtStart={() => (i === 0 ? removeFirst() : join(i))}
            />
          </li>
        ))}
      </List>
    </section>
  );
};
