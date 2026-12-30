// Takes over the pre-rendered recipe page in the browser, which makes it editable.
import { hydrateRoot } from 'react-dom/client';
import { RecipePage } from './components/RecipePage';

const root = document.getElementById('root')!;
hydrateRoot(root, <RecipePage recipe={JSON.parse(root.dataset.recipe!)} />);
