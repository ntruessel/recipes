// Reads and commits recipe files through the GitHub API, directly from the browser.
import type { components, operations } from '@octokit/openapi-types';
import { parseRecipe, type Recipe, stringifyRecipe } from './recipe';

type File = components['schemas']['content-file'];
type SaveRequest =
  operations['repos/create-or-update-file-contents']['requestBody']['content']['application/json'];
type DeleteRequest = operations['repos/delete-file']['requestBody']['content']['application/json'];

const owner = 'ntruessel';
const repository = 'recipes';

export const repositoryName = `${owner}/${repository}`;

/** GitHub's form for a new token, filled in except for the choice of repository. */
export const newTokenUrl = new URL('https://github.com/settings/personal-access-tokens/new');
newTokenUrl.searchParams.set('name', 'Rezepte');
newTokenUrl.searchParams.set('target_name', owner);
newTokenUrl.searchParams.set('expires_in', '366');
newTokenUrl.searchParams.set('contents', 'write');

const recipesUrl = new URL(`/repos/${repositoryName}/contents/recipes/`, 'https://api.github.com');

export class GitHubError extends Error {
  /** Whether another token may help. */
  readonly tokenRejected: boolean;

  constructor(message: string, tokenRejected = false) {
    super(message);
    this.tokenRejected = tokenRejected;
  }
}

export interface LoadedRecipe {
  recipe: Recipe;
  /** Identifies the loaded version, so that saving can't overwrite a newer one. */
  sha: string;
}

export const loadRecipe = async (name: string, token: string): Promise<LoadedRecipe> => {
  const response = await request(name, token);
  const file: File = await response.json();
  return { recipe: parseRecipe(decodeBase64(file.content)), sha: file.sha };
};

/**
 * Commits the recipe, unless there is a newer version than the one with the given sha.
 * Without a sha, it only creates a new file.
 */
export const saveRecipe = async (name: string, recipe: Recipe, sha: string | undefined, message: string, token: string) => {
  const body: SaveRequest = { message, content: encodeBase64(stringifyRecipe(recipe)), sha };
  await request(name, token, { method: 'PUT', body: JSON.stringify(body) });
};

/** Commits the removal of the recipe, unless there is a newer version than the one with the given sha. */
export const deleteRecipe = async (name: string, sha: string, message: string, token: string) => {
  const body: DeleteRequest = { message, sha };
  await request(name, token, { method: 'DELETE', body: JSON.stringify(body) });
};

const request = async (name: string, token: string, init?: RequestInit): Promise<Response> => {
  const url = new URL(`${name}.json`, recipesUrl);
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
    });
  } catch {
    throw new GitHubError('GitHub ist nicht erreichbar.');
  }
  if (!response.ok) throw describeError(response);
  return response;
};

const describeError = ({ status, headers }: Response): GitHubError => {
  if (status === 429 || headers.get('X-RateLimit-Remaining') === '0') {
    return new GitHubError('Zu viele Anfragen an GitHub. Versuche es später wieder.');
  }
  switch (status) {
    case 401:
      return new GitHubError('Das Token ist ungültig oder abgelaufen.', true);
    case 403:
      return new GitHubError('Das Token hat keine Schreibrechte für dieses Repository.', true);
    case 404:
      return new GitHubError('Das Rezept wurde auf GitHub nicht gefunden, oder das Token hat keinen Zugriff darauf.', true);
    case 409:
      return new GitHubError(
        'Das Rezept wurde inzwischen auf GitHub geändert, deshalb ist nichts passiert. ' +
          'Kopiere deine Änderungen, brich ab und bearbeite die neue Version.',
      );
    case 422:
      return new GitHubError('Es gibt bereits ein Rezept mit diesem Namen. Wähle einen anderen Titel.');
    default:
      return new GitHubError(`GitHub meldet einen Fehler (${status}).`);
  }
};

// The API transfers files as base64, which btoa and atob only support for bytes, not for text.
const encodeBase64 = (text: string): string => {
  return btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join(''));
};

const decodeBase64 = (base64: string): string => {
  return new TextDecoder().decode(Uint8Array.from(atob(base64), (char) => char.charCodeAt(0)));
};
