interface Props {
  title: string;
  entries: string[];
  ordered?: boolean;
}

/** A titled list of texts. Shows nothing if there are none. */
export function TextList({ title, entries, ordered = false }: Props) {
  if (entries.length === 0) return null;
  const List = ordered ? 'ol' : 'ul';
  return (
    <>
      <h2>{title}</h2>
      <List>
        {entries.map((entry, i) => (
          <li key={i}>{entry}</li>
        ))}
      </List>
    </>
  );
}
