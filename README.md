# Rezepte

My recipes, published at https://rezepte.ntruessel.ch. Every push to `main` rebuilds the site.

Recipes are JSON files in `recipes/`. The file name becomes the address: `recipes/hummus.json` → `/rezept/hummus/`.

## Editing online

"Bearbeiten" on a recipe page asks for a GitHub token the first time. It links to GitHub's form for a
[fine-grained token](https://github.com/settings/personal-access-tokens/new) with everything filled in except the
repository. The token needs:

- **Repository access:** only this repository
- **Permissions:** Contents: Read and write

It is kept in the browser's local storage. Saving creates a commit on `main`.

## Local development

```sh
npm install
npm run build
npm run preview
```
