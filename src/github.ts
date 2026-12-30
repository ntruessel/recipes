// Reads and commits recipe files through GitHub's GraphQL API, directly from the browser, and follows their deployment.
import { parseRecipe, type Recipe, stringifyRecipe } from './recipe';

const owner = 'ntruessel';
const repository = 'recipes';
const branch = 'main';
const apiUrl = new URL('https://api.github.com/graphql');

export const repositoryName = `${owner}/${repository}`;

/** GitHub's form for a new token, filled in except for the choice of repository. */
export const newTokenUrl = new URL('https://github.com/settings/personal-access-tokens/new');
newTokenUrl.searchParams.set('name', 'Rezepte');
newTokenUrl.searchParams.set('target_name', owner);
newTokenUrl.searchParams.set('expires_in', '365');
newTokenUrl.searchParams.set('contents', 'write');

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
  /** Identifies the loaded version, so that a newer one can't be overwritten. */
  sha: string;
}

export const loadRecipe = async (name: string, token: string): Promise<LoadedRecipe> => {
  const { file } = await readFile(name, token);
  if (!file) throw new GitHubError('Das Rezept wurde auf GitHub nicht gefunden.');
  return { recipe: parseRecipe(file.text), sha: file.oid };
};

/** Fails if GitHub doesn't accept the token. Whether it may write only shows when saving. */
export const checkToken = async (token: string) => {
  await request('query { viewer { login } }', {}, token);
};

interface Change {
  /** The version to replace or delete. Missing for a new recipe. */
  previous?: { name: string; sha: string };
  /** What to save. Missing to delete the recipe. */
  next?: { name: string; recipe: Recipe };
  message: string;
}

/** Creates, changes, renames or deletes a recipe in a single commit, and returns its id. Never overwrites other changes. */
export const commitRecipe = async ({ previous, next, message }: Change, token: string): Promise<string> => {
  const renamed = previous?.name !== next?.name;
  const current = previous && (await readFile(previous.name, token));
  const target = next && renamed ? await readFile(next.name, token) : undefined;
  if (previous && current?.file?.oid !== previous.sha) {
    throw new GitHubError(
      'Das Rezept wurde inzwischen auf GitHub geändert, deshalb ist nichts passiert. ' +
        'Kopiere deine Änderungen, brich ab und bearbeite die neue Version.',
    );
  }
  if (target?.file) {
    throw new GitHubError('Es gibt bereits ein Rezept mit diesem Namen. Wähle einen anderen Titel.');
  }
  const { createCommitOnBranch } = await request<{ createCommitOnBranch: { commit: { oid: string } } }>(
    `mutation ($input: CreateCommitOnBranchInput!) {
      createCommitOnBranch(input: $input) { commit { oid } }
    }`,
    {
      input: {
        branch: { repositoryNameWithOwner: repositoryName, branchName: branch },
        // GitHub refuses the commit if anything has changed since the first check above.
        expectedHeadOid: (current ?? target)?.head,
        message: { headline: message },
        fileChanges: {
          additions: next ? [{ path: filePath(next.name), contents: encodeBase64(stringifyRecipe(next.recipe)) }] : [],
          deletions: previous && renamed ? [{ path: filePath(previous.name) }] : [],
        },
      },
    },
    token,
  );
  return createCommitOnBranch.commit.oid;
};

const runsUrl = new URL(`https://api.github.com/repos/${repositoryName}/actions/runs`);
// Deploying takes about half a minute.
const firstCheck = 15_000;
const checkInterval = 5_000;
const patience = 180_000;

export type DeploymentResult = 'live' | 'failed' | 'unknown';

/**
 * Waits until the site with this commit is live or its deployment has failed.
 * The token only raises GitHub's request limit: the status is public.
 */
export const waitForDeployment = async (
  commit: string,
  savedAt: number,
  token: string | null,
  signal: AbortSignal,
): Promise<DeploymentResult> => {
  const url = new URL(runsUrl);
  url.searchParams.set('head_sha', commit);
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
  await pause(savedAt + firstCheck - Date.now());
  while (!signal.aborted) {
    try {
      const response = await fetch(url, { cache: 'no-store', headers, signal });
      if (!response.ok) return 'unknown';
      const { workflow_runs: [run] } = await response.json();
      if (run?.conclusion === 'success') return 'live';
      // A run is cancelled when a newer change is waiting, which then includes this one.
      if (run?.status === 'completed') return run.conclusion === 'cancelled' ? 'unknown' : 'failed';
    } catch {
      // Offline for a moment, perhaps. The next check may work.
    }
    if (Date.now() > savedAt + patience) break;
    await pause(checkInterval);
  }
  return 'unknown';
};

const pause = (duration: number) => new Promise((resolve) => setTimeout(resolve, duration));

const filePath = (name: string): string => `recipes/${name}.json`;

interface FileData {
  repository: {
    ref: { target: { oid: string } };
    object: { oid: string; text: string } | null;
  };
}

/** Reads a recipe file, if it exists, and the commit that the branch is at. */
const readFile = async (name: string, token: string) => {
  const { repository: data } = await request<FileData>(
    `query ($owner: String!, $repository: String!, $branch: String!, $file: String!) {
      repository(owner: $owner, name: $repository) {
        ref(qualifiedName: $branch) { target { oid } }
        object(expression: $file) { ... on Blob { oid text } }
      }
    }`,
    { owner, repository, branch, file: `${branch}:${filePath(name)}` },
    token,
  );
  return { head: data.ref.target.oid, file: data.object };
};

const request = async <Data>(query: string, variables: object, token: string): Promise<Data> => {
  let response: Response;
  try {
    response = await fetch(apiUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ query, variables }),
    });
  } catch {
    throw new GitHubError('GitHub ist nicht erreichbar.');
  }
  if (response.status === 401) throw new GitHubError('Das Token ist ungültig oder abgelaufen.', true);
  if (!response.ok) throw new GitHubError(`GitHub meldet einen Fehler (${response.status}). Versuche es später wieder.`);
  const { data, errors } = await response.json();
  if (errors) throw describeError(errors[0]);
  return data;
};

const describeError = ({ type, message }: { type?: string; message: string }): GitHubError => {
  switch (type) {
    case 'FORBIDDEN':
      return new GitHubError('Das Token hat keine Schreibrechte für dieses Repository.', true);
    case 'STALE_DATA':
      return new GitHubError('Auf GitHub wurde gerade etwas anderes geändert. Versuche es nochmals.');
    default:
      return new GitHubError(`GitHub meldet einen Fehler: ${message}`);
  }
};

// Files are sent as base64, which btoa only supports for bytes, not for text.
const encodeBase64 = (text: string): string =>
  btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join(''));
