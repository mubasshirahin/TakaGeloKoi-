# 6. Architecture

[← Docs index](README.md)

TakaGeloKoi is a classic **MERN** application: a React single-page app talks to a stateless Express REST API, which stores data in MongoDB through Mongoose.

## 1. Layered architecture

```mermaid
flowchart TB
    subgraph Presentation["Presentation layer (client/src)"]
      PG[pages/*.jsx<br/>19 route-level pages]
      CM[components/<br/>Navbar · TransactionForm · TransactionList]
      HK[hooks/<br/>useTransactions · useAccounts · useCategories · useProfile]
      AC[api/client.js<br/>fetch wrapper + Bearer token]
    end

    subgraph Application["Application layer (server/src)"]
      SV[server.js<br/>Express, CORS, JSON, error handler]
      MW[middleware/auth.js<br/>JWT verification]
      RT[routes/*.js<br/>11 routers, validation, business rules]
    end

    subgraph Data["Data layer"]
      MD[models/*.js<br/>8 Mongoose schemas]
      DB[(MongoDB)]
    end

    PG --> CM
    PG --> HK
    HK --> AC
    PG --> AC
    AC -- "HTTP JSON" --> SV
    SV --> MW --> RT
    SV --> RT
    RT --> MD --> DB
```

| Layer | Responsibility | Key files |
| --- | --- | --- |
| Presentation | Routing, forms, charts, client-side aggregation for the dashboard, reports and calendar | `App.jsx`, `pages/`, `styles.css` |
| Application | Authentication, input validation, ownership checks, transfers, exports | `server.js`, `middleware/auth.js`, `routes/` |
| Data | Schemas, enums, indexes, persistence | `models/`, `config/db.js` |

## 2. Component diagram

```mermaid
flowchart LR
    subgraph Browser
      direction TB
      APP[App.jsx<br/>BrowserRouter + Protected routes]
      NAV[Navbar<br/>links · calculator · profile menu]
      FORMS[Income / Expense / Transfer]
      VIEWS[Dashboard · Reports · Snapshot · Calendar]
      PLAN[Daily / Monthly budget · Recurring]
      SETTINGS[Settings · Profile · Export]
      ADMINUI[Login audit]
      CLIENT[api/client.js]
      APP --> NAV
      APP --> FORMS
      APP --> VIEWS
      APP --> PLAN
      APP --> SETTINGS
      APP --> ADMINUI
      FORMS --> CLIENT
      VIEWS --> CLIENT
      PLAN --> CLIENT
      SETTINGS --> CLIENT
      ADMINUI --> CLIENT
    end

    subgraph API["Express API"]
      direction TB
      AUTH[auth + password]
      TX[transactions + transfers]
      MASTER[accounts + categories]
      PLANAPI[budgets + recurring]
      EXPORT[export<br/>CSV · PDFKit]
      PROFILE[profile]
      ADMIN[admin]
      JWT{{auth middleware}}
    end

    DB[(MongoDB)]

    CLIENT --> AUTH
    CLIENT --> JWT
    JWT --> TX
    JWT --> MASTER
    JWT --> PLANAPI
    JWT --> EXPORT
    JWT --> PROFILE
    JWT --> ADMIN
    AUTH --> DB
    TX --> DB
    MASTER --> DB
    PLANAPI --> DB
    EXPORT --> DB
    PROFILE --> DB
    ADMIN --> DB
```

## 3. Deployment diagram

```mermaid
flowchart LR
    subgraph Device["User device"]
      BR[Web browser]
    end

    subgraph Host["Application server (Linux, Node.js)"]
      STATIC[Static files<br/>client/dist]
      NODE[Node.js process<br/>server/src/server.js<br/>PORT]
    end

    subgraph Cloud["MongoDB Atlas or self-hosted"]
      MDB[(takagelokoi database)]
    end

    BR -- "HTTPS: HTML, JS, CSS" --> STATIC
    BR -- "HTTPS: /api JSON + JWT" --> NODE
    NODE -- "MONGO_URI (TLS)" --> MDB
```

**Current hosting:** the client is on **Netlify** (`takagelokoi.netlify.app`), built from `main` by Netlify's GitHub integration, with deploy previews on pull requests. The API was hosted as a **Render** web service (`takagelokoi.onrender.com`), which is currently suspended. The workflow's SSH deploy stage is an alternative for a self-hosted Linux server.

The client is a static Vite build, so it can be served by any web server or static host. `VITE_API_URL` is set at build time to point at the API. The API reads `PORT`, `MONGO_URI`, `JWT_SECRET` and `ADMIN_EMAIL` from the environment.

## 4. CI/CD pipeline

```mermaid
flowchart LR
    P([push to main<br/>pull request<br/>manual run]) --> C1
    P --> C2

    subgraph CI
      C1[client job<br/>npm ci · ESLint · vite build<br/>upload client-dist]
      C2[server job, matrix Node 22 / 24<br/>npm ci · node --check · node --test]
    end

    C1 --> G{push to main<br/>and DEPLOY_ENABLED = true?}
    C2 --> G
    G -- no --> SKIP[Deploy skipped]
    G -- yes --> CD

    subgraph CD["CD (environment: production)"]
      D1[download client-dist] --> D2[tar server + client/dist]
      D2 --> D3[scp to DEPLOY_HOST]
      D3 --> D4[npm ci --omit=dev<br/>restart service]
      D4 --> D5[remove SSH key, always]
    end
```

### Design choices

| Choice | Why |
| --- | --- |
| Separate client and server jobs | They have separate `package-lock.json` files and fail for different reasons, so each gets its own log and cache. |
| Node.js **22 / 24 matrix** for the server | Both are supported LTS lines. Catching a breaking change on the newer line before it reaches production is cheap. |
| `npm ci` with lockfile caching | Installs exactly what's in the lockfile, and the cache keeps runs fast. |
| `node --check` on every server file | The server has no build step, so a syntax check is the closest thing to a compile. |
| Build artifact reused by CD | The deploy ships the exact bundle that CI built and linted, instead of building again. |
| `concurrency` with cancel-in-progress | A new push cancels the older run on the same branch. |
| `permissions: contents: read` | The workflow token can't write to the repository. |
| Deploy gated by `vars.DEPLOY_ENABLED` | Deployment is switched on in repository settings, not in code, so forks and pull requests never deploy. |
| Secrets in `secrets`, host details in `vars` | The SSH key is never printed, and the host can change without a commit. |

## 5. Security design

| Concern | How it's handled | Where |
| --- | --- | --- |
| Password storage | bcrypt with cost 10, never returned by the API | `routes/auth.js`, `routes/passwordReset.js` |
| Authentication | JWT signed with `JWT_SECRET`, `sub` = user ID, expires in 7 days | `routes/auth.js` |
| Authorisation | `auth` middleware on every private router; every query filters by `req.user.id` | `middleware/auth.js`, `routes/*` |
| Admin access | Compared against `ADMIN_EMAIL` on each request; returns 403 if not set | `routes/admin.js` |
| User enumeration | Login gives the same `Invalid credentials` for both cases; reset request always says `ok` | `routes/auth.js`, `routes/passwordReset.js` |
| Reset tokens | 20 random bytes, stored as SHA-256, 15-minute expiry, all deleted after use | `routes/passwordReset.js` |
| Token exposure | The client holds the JWT in React state only, not in `localStorage` | `client/src/App.jsx`, `api/client.js` |
| Error leakage | One error handler returns `Server error`; details go to the server log only | `server.js` |
| Audit | Every login attempt is stored with IP and user agent | `models/LoginAudit.js` |
| Secrets | `.env` files are ignored by Git; examples ship as `.env.example` | `.gitignore` |

Known gaps are listed under [future work](08-testing-and-project-plan.md#4-future-work).

## 6. Role-based access matrix

| Endpoint group | Visitor | User | Owner |
| --- | :---: | :---: | :---: |
| `GET /health` | ✅ | ✅ | ✅ |
| `POST /auth/register`, `POST /auth/login` | ✅ | ✅ | ✅ |
| `POST /password/request`, `POST /password/confirm` | ✅ | ✅ | ✅ |
| `/profile` | ❌ 401 | ✅ own | ✅ own |
| `/transactions`, `/transfers` | ❌ 401 | ✅ own | ✅ own |
| `/accounts`, `/categories` | ❌ 401 | ✅ own | ✅ own |
| `/budgets`, `/recurring` | ❌ 401 | ✅ own | ✅ own |
| `/export` | ❌ 401 | ✅ own | ✅ own |
| `GET /admin/logins` | ❌ 401 | ❌ 403 | ✅ all users |
