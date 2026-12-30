import type { RecipeFile } from '../recipe';
import { type ListEntry, ListPage } from './ListPage';
import { RecipePage } from './RecipePage';

/** What a page shows: the list, or one recipe. */
export type PageData = { recipes: ListEntry[] } | { file: RecipeFile };

/** Rendered by the build, and taken over by the client script in the browser. */
export const Page = ({ data }: { data: PageData }) =>
  'file' in data ? <RecipePage file={data.file} /> : <ListPage recipes={data.recipes} />;
