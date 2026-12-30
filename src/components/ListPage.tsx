import { newRecipePath, recipePath } from '../urls';
import type { Deployment } from '../useDeployment';
import { Notice } from './Notice';

export interface ListEntry {
  name: string;
  title: string;
}

export const ListPage = ({ recipes, deployment }: { recipes: ListEntry[]; deployment: Deployment }) => {
  return (
    <main>
      <h1>Rezepte</h1>
      <ul className="recipes">
        {recipes.map(({ name, title }) => (
          <li key={name}>
            <a href={recipePath(name)}>{title}</a>
          </li>
        ))}
        <li className="new">
          <a href={newRecipePath}>+ Neues Rezept</a>
        </li>
      </ul>
      <div className="bar">
        <Notice message={deployment.message} onClose={deployment.closeMessage} />
      </div>
    </main>
  );
};
