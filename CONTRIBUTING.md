# Contributing to TakaGeloKoi

Thanks for helping people find out where their Taka went.

## Getting set up

Follow [Getting started](README.md#getting-started) in the README. Load the demo data with `npm run seed` in `server/`.

## Workflow

1. Open or pick an issue so the work is visible.
2. Create a branch from `main`, for example `feat/recurring-autopost` or `fix/transfer-validation`.
3. Keep commits small, with messages in the imperative mood ("Add yearly budget view").
4. Open a pull request using the template.

## Before you open a pull request

```bash
cd server && npm test
cd client && npm run lint && npm run build
```

**CI must pass.** The [CI/CD workflow](.github/workflows/ci-cd.yml) runs ESLint and the Vite build for the client, and the unit tests on Node.js 22 and 24 for the server. Pull requests with a failing check won't be merged.

## Code guidelines

- **Server:** every query in a private route must filter by `req.user.id`. Validate input in the route and return `{ message }` with the right status code.
- **Client:** call the API through `src/api/client.js`, and reuse the CSS custom properties in `styles.css` instead of hard-coded colours.
- **Docs:** if you change a model, an endpoint or a main flow, update the matching file in [`docs/`](docs/README.md).

## Reporting bugs and security issues

Use the issue templates for bugs and ideas. For security problems, follow [SECURITY.md](SECURITY.md) instead.
