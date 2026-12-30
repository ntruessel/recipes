import type { Recipe as RecipeData } from '../recipe';
import { EditableText } from './EditableText';
import { TextList } from './TextList';

interface Props {
  recipe: RecipeData;
  /** Makes the recipe editable. */
  onChange?: (recipe: RecipeData) => void;
}

export const Recipe = ({ recipe, onChange }: Props) => {
  return (
    <article>
      <h1>
        <EditableText
          value={recipe.title}
          label="Titel"
          onChange={onChange && ((title) => onChange({ ...recipe, title: title.replaceAll('\n', ' ') }))}
        />
      </h1>
      <TextList
        title="Zutaten"
        entryLabel="Zutat"
        entries={recipe.ingredients}
        onChange={onChange && ((ingredients) => onChange({ ...recipe, ingredients }))}
      />
      <TextList
        title="Zubereitung"
        entryLabel="Schritt"
        entries={recipe.steps}
        ordered
        onChange={onChange && ((steps) => onChange({ ...recipe, steps }))}
      />
    </article>
  );
};
