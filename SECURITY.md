# Security policy

TakaGeloKoi stores personal financial data, so security reports are taken seriously.

## Supported versions

| Version | Supported |
| --- | :---: |
| `main` | ✅ |
| Older commits | ❌ |

## Reporting a vulnerability

Please **don't open a public issue**. Report it privately through [GitHub security advisories](https://github.com/mubasshirahin/TakaGeloKoi-/security/advisories/new).

Include:

- What the issue is and where it is (file, endpoint or page)
- Steps to reproduce, or a proof of concept
- The impact you expect (for example, reading another user's transactions)

You should get a reply within 7 days. Once a fix is ready, you'll be credited in the release notes unless you'd rather not be.

## Scope

In scope: the Express API in `server/` and the React app in `client/`.
Out of scope: your own MongoDB hosting, leaked `.env` files on your machine, and denial-of-service through very large request volumes.

## Hardening checklist for deployments

- Set a long, random `JWT_SECRET` and keep `.env` out of Git
- Run with `NODE_ENV=production`, so password reset tokens aren't returned in the API response
- Serve the client and API over HTTPS
- Restrict MongoDB network access to the API host
- Set `ADMIN_EMAIL` only if you need the login audit
