import { newRecipePath, recipePath } from '../urls';
import { useDeployment } from '../useDeployment';
import { Notice } from './Notice';

export interface ListEntry {
  name: string;
  title: string;
}

export const ListPage = ({ recipes }: { recipes: ListEntry[] }) => {
  const { deploymentMessage, closeDeploymentMessage } = useDeployment(true);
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
        <Notice message={deploymentMessage} onClose={closeDeploymentMessage} />
      </div>
    </main>
  );
};
