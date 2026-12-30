// Takes over the pre-rendered recipe page in the browser, which makes it editable.
import { hydrateRoot } from 'react-dom/client';
import { RecipePage } from './components/RecipePage';

const recipe = JSON.parse(document.getElementById('recipe')!.textContent!);
hydrateRoot(document.getElementById('root')!, <RecipePage recipe={recipe} />);
