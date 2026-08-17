# Changesets

This folder is managed by [Changesets](https://github.com/changesets/changesets).

- Add a changeset when you make a user-facing change: `pnpm changeset`
- Version packages + update changelogs: `pnpm version` (runs `changeset version`)
- Publish to npm: `pnpm release` (builds, then `changeset publish`)

Private packages (`@jsonlens/playground`, `@jsonlens/icons`, `@jsonlens/plugins`) are ignored.
