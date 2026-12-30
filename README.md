# Rezepte

My recipes, published at https://rezepte.ntruessel.ch. Every push to `main` rebuilds the site.

Recipes are JSON files in `recipes/`. The file name becomes the address: `recipes/hummus.json` → `/hummus/`.
A recipe can't be named `new`, because that is the address for creating recipes.

## Editing online

"Neues Rezept" on the list creates a recipe. Its file name comes from the title. Changing the title
also renames the file, and with it the address of the recipe.
"Rezept löschen" is in edit mode, below the recipe. Deleted recipes can be restored from the Git history.

Editing or creating a recipe asks for a GitHub token the first time. It links to GitHub's form for a
[fine-grained token](https://github.com/settings/personal-access-tokens/new) with everything filled in except the
repository. The token needs:

- **Repository access:** "Only select repositories" with only this repository. GitHub preselects "All repositories", and
  a link can't change that.
- **Permissions:** Contents: Read and write

It is kept in the browser's local storage. Saving creates a commit on `main`.
The message about it stays when moving to another page, and follows the deployment. Once the change is live, the page
reloads, unless you are editing. This needs no further permission, because the status of a public repository is public.

## App

On Android, open the site in Chrome and choose "App installieren" (or "Zum Startbildschirm hinzufügen") from the menu.
All recipes can be read offline. Editing needs a connection.

## Local development

```sh
npm install
npm run build
npm run preview
```
