<div align="center">

<img src="client/src/assets/logo.png" alt="TakaGeloKoi logo" width="110" />

# TakaGeloKoi

**টাকা গেলো কই? Find out where your Taka went.**

A MERN personal finance tracker for people in Bangladesh who want to see where their money goes.
Record income and expenses across Cash, bKash and bank accounts, set daily and monthly budgets,
plan recurring bills, and export everything to CSV or PDF. All amounts are shown in BDT.

<p>
  <img src="https://img.shields.io/badge/React-18-C1121F?style=for-the-badge&logo=react&logoColor=F2F2F4" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-5-C1121F?style=for-the-badge&logo=vite&logoColor=F2F2F4" alt="Vite 5" />
  <img src="https://img.shields.io/badge/React_Router-6-C1121F?style=for-the-badge&logo=reactrouter&logoColor=F2F2F4" alt="React Router 6" />
  <img src="https://img.shields.io/badge/ESLint-9-C1121F?style=for-the-badge&logo=eslint&logoColor=F2F2F4" alt="ESLint 9" />
  <br />
  <img src="https://img.shields.io/badge/Node.js-22_|_24-2A1416?style=for-the-badge&logo=nodedotjs&logoColor=F2F2F4" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-4-2A1416?style=for-the-badge&logo=express&logoColor=F2F2F4" alt="Express 4" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose_8-2A1416?style=for-the-badge&logo=mongodb&logoColor=F2F2F4" alt="MongoDB with Mongoose 8" />
  <img src="https://img.shields.io/badge/JWT-Auth-2A1416?style=for-the-badge&logo=jsonwebtokens&logoColor=F2F2F4" alt="JWT auth" />
  <img src="https://img.shields.io/badge/Netlify-Hosting-2A1416?style=for-the-badge&logo=netlify&logoColor=F2F2F4" alt="Netlify" />
</p>

<p>
  <a href="https://github.com/mubasshirahin/TakaGeloKoi-/actions/workflows/ci-cd.yml"><img src="https://img.shields.io/github/actions/workflow/status/mubasshirahin/TakaGeloKoi-/ci-cd.yml?branch=main&label=CI%2FCD&style=flat-square" alt="CI/CD status" /></a>
  <img src="https://img.shields.io/github/last-commit/mubasshirahin/TakaGeloKoi-?style=flat-square" alt="Last commit" />
  <img src="https://img.shields.io/github/repo-size/mubasshirahin/TakaGeloKoi-?style=flat-square" alt="Repo size" />
</p>

[About](#about) · [Features](#features) · [Screenshots](#screenshots) · [Design docs](#design-documentation) · [Tech stack](#tech-stack) · [Getting started](#getting-started) · [API](#api-overview) · [CI/CD](#cicd)

<br />

<img src="docs/screenshots/dashboard.png" alt="TakaGeloKoi home dashboard" width="100%" />

</div>

---

## About

*Taka gelo koi?* is what most of us ask at the end of the month. Salary arrives in the bank, some of it moves to bKash, some becomes cash for rickshaws and groceries, and by the 25th nobody remembers where it all went. Spreadsheets get abandoned, and general-purpose apps don't think in Taka or in the way money moves here.

**TakaGeloKoi** keeps it simple. Every income and expense is tagged with a category and an account. Transfers between accounts don't count as spending. The home page shows your total, a per-account breakdown and six months of cash flow, so the answer to "where did it go?" is one screen away.

### Who it's for

| | Personal user | Owner (admin) |
| --- | --- | --- |
| **Who** | Students, job holders and families in Bangladesh tracking their own money | The person who runs the deployment |
| **Sign-up** | Name, email and password | The account whose email matches `ADMIN_EMAIL` on the server |
| **Can do** | Track income, expenses and transfers; budgets; recurring items; reports; CSV and PDF export | Everything a user can do, plus view the **login audit** of all sign-in attempts |

> [!IMPORTANT]
> **Every record is private to its owner.** Each API query is filtered by the `userId` inside the signed JWT, so one user can never read or change another user's accounts, categories or transactions. Admin access is not a database flag: it's granted only to the email set in the server's `ADMIN_EMAIL` environment variable.

## Features

<table>
<tr>
<td width="50%" valign="top">

### Track money
- **Income and expense entries** with amount, category, account, date and note
- **Multiple accounts** (Cash, bKash, Bank and more). Every new user starts with a **Cash** account
- **Transfers** between accounts, saved as a matching pair so they don't distort spending
- **Custom categories** for income and expenses, managed from Settings
- **Initial balance** adjustment for each account from the home page

</td>
<td width="50%" valign="top">

### Plan and understand
- **Home dashboard** with the total balance, money by account, a balance donut and a six-month cash-flow line chart
- **Reports** with totals, a last-6-months bar chart, top categories and a short spending insight
- **Monthly snapshot** comparing this month with last month (income, expense, net)
- **Calendar** view of transactions by day
- **Daily and monthly budgets** set per month of the year
- **Recurring items** (daily, weekly, monthly, yearly or every *n* months) with their next due date

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Trust and safety
- **bcrypt** password hashing and **JWT** bearer tokens that expire after 7 days
- **Per-user data isolation** on every query
- **Login audit** of every success and failure, with IP and user agent, visible to the owner only
- **Password reset** with a random token that is stored only as a SHA-256 hash and expires after 15 minutes
- **No user enumeration**: a reset request returns the same response whether or not the email exists
- **Delete my account**, which removes the user with their accounts, categories, transactions and login history

</td>
<td width="50%" valign="top">

### Experience
- **CSV and PDF export** for the last hour, week, month, year or all time. The PDF has a running balance on each row
- **Built-in calculator** in the navigation bar
- **Dark theme** in red and charcoal, with Manrope and Playfair Display type
- **Responsive layout** that stacks cards and navigation on small screens, plus a profile menu (Edit profile, Settings, Logout)
- **BDT formatting** across the app

</td>
</tr>
</table>

## Screenshots

<div align="center">
<table>
<tr>
<td><img src="docs/screenshots/reports.png" alt="Reports page" /></td>
<td><img src="docs/screenshots/expense.png" alt="Expense page" /></td>
</tr>
<tr>
<td align="center"><sub><b>Reports</b>: totals, six-month trend and top categories</sub></td>
<td align="center"><sub><b>Expense</b>: add an expense and see the history</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/transfer.png" alt="Transfer page" /></td>
<td><img src="docs/screenshots/calendar.png" alt="Calendar page" /></td>
</tr>
<tr>
<td align="center"><sub><b>Transfer</b>: move money between Cash, bKash and Bank</sub></td>
<td align="center"><sub><b>Calendar</b>: transactions for any day</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/monthly-budget.png" alt="Monthly budget page" /></td>
<td><img src="docs/screenshots/recurring.png" alt="Recurring page" /></td>
</tr>
<tr>
<td align="center"><sub><b>Monthly budget</b>: a spending plan for each month</sub></td>
<td align="center"><sub><b>Recurring</b>: rent, salary and other repeating items</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/snapshot.png" alt="Monthly snapshot page" /></td>
<td><img src="docs/screenshots/login.png" alt="Login page" /></td>
</tr>
<tr>
<td align="center"><sub><b>Snapshot</b>: this month compared with last month</sub></td>
<td align="center"><sub><b>Login</b></sub></td>
</tr>
</table>
</div>

## Design documentation

The [`docs/`](docs/README.md) folder contains the full software engineering documentation. Every diagram is written in Mermaid, so GitHub renders it inline, and each one is based on the real code.

| | Document | Highlights |
| --- | --- | --- |
| 📋 | [Requirements (SRS)](docs/01-requirements.md) | 24 functional and 8 non-functional requirements, 12 business rules |
| 🎭 | [Use cases](docs/02-use-cases.md) | Use case diagram, detailed specifications, user stories |
| 🗄️ | [Database design](docs/03-database-design.md) | **ERD**, data dictionary, normalization, indexes |
| 🧩 | [UML diagrams](docs/04-uml-diagrams.md) | **Class**, **sequence** (×5), **activity** (×2), **state machine** (×3) |
| 🔀 | [Data flow diagrams](docs/05-data-flow-diagrams.md) | DFD Level 0, 1 and 2 |
| 🏗️ | [Architecture](docs/06-architecture.md) | Layered architecture, **component** and **deployment** diagrams, CI/CD, security, RBAC |
| 🔌 | [API reference](docs/07-api-reference.md) | All 28 REST endpoints with auth, parameters and error codes |
| 🧪 | [Testing and plan](docs/08-testing-and-project-plan.md) | Test cases, traceability matrix, **Gantt chart**, future work |

<details>
<summary><b>Preview: Entity Relationship Diagram</b></summary>

```mermaid
erDiagram
    USER ||--o{ ACCOUNT : owns
    USER ||--o{ CATEGORY : defines
    USER ||--o{ TRANSACTION : records
    USER ||--o{ BUDGET : sets
    USER ||--o{ RECURRING_ITEM : plans
    USER |o--o{ LOGIN_AUDIT : "is logged in"
    USER ||--o{ PASSWORD_RESET : requests
    ACCOUNT ||..o{ TRANSACTION : "named in"
    CATEGORY ||..o{ TRANSACTION : "named in"
```

See the [full ERD with every attribute →](docs/03-database-design.md)

</details>

<details>
<summary><b>Preview: transfer between accounts</b></summary>

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as React SPA
    participant API as Express API
    participant DB as MongoDB
    U->>UI: Transfer 10,000 from Bank to Cash
    UI->>API: POST /api/transfers (Bearer JWT)
    API->>API: verify JWT, amount > 0, accounts differ
    API->>DB: find both accounts for this user
    alt an account is missing
        API-->>UI: 400 Account not found
    else both found
        API->>DB: insert expense (Bank, category Transfer)
        API->>DB: insert income (Cash, category Transfer)
        API-->>UI: 201 outgoing + incoming
    end
```

</details>

## Tech stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, React Router 6, Vite 5 |
| **Styling** | Hand-written CSS with custom properties, Google Fonts (Manrope, Playfair Display) |
| **Charts** | Hand-built SVG and CSS charts (no chart library) |
| **Backend** | Node.js, Express 4 |
| **Database** | MongoDB with Mongoose 8 |
| **Auth** | JWT (`jsonwebtoken`), bcrypt |
| **Export** | CSV generated on the server, PDF with PDFKit |
| **Tooling** | ESLint 9, Node's built-in test runner (`node --test`), nodemon |
| **CI/CD** | GitHub Actions |

## Architecture

```mermaid
flowchart LR
    U([User / Owner]) --> FE

    subgraph Client
      FE[React 18 SPA<br/>Vite · React Router]
    end

    subgraph Server
      API[Express 4 REST API<br/>JWT middleware]
      EX[Export service<br/>CSV · PDFKit]
    end

    DB[(MongoDB<br/>Atlas or local)]

    FE -- "fetch /api + Bearer JWT" --> API
    API --> EX
    API -- Mongoose --> DB
```

## Getting started

### Prerequisites
- [Node.js](https://nodejs.org/) 22 or later
- A MongoDB database: a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster or a local `mongod`

### 1. Clone the repository

```bash
git clone https://github.com/mubasshirahin/TakaGeloKoi-.git
cd TakaGeloKoi-
```

### 2. Configure the environment

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

| Variable | File | Purpose |
| --- | --- | --- |
| `PORT` | `server/.env` | API port (default `5000`) |
| `MONGO_URI` | `server/.env` | MongoDB connection string |
| `JWT_SECRET` | `server/.env` | Secret used to sign tokens. Use a long random string |
| `ADMIN_EMAIL` | `server/.env` | Email of the owner who can open the login audit |
| `VITE_API_URL` | `client/.env` | Base URL of the API (default `http://localhost:5000`) |

### 3. Install and run

```bash
# API
cd server
npm install
npm run dev        # http://localhost:5000

# In a second terminal: the web app
cd client
npm install
npm run dev        # http://localhost:5173
```

### Demo account

Load six months of sample data (salary, tuition, rent, bKash recharges, groceries, budgets and recurring bills):

```bash
cd server
npm run seed
```

| Email | Password |
| --- | --- |
| `demo@takagelokoi.local` | `demo1234` |

To see the login audit, set `ADMIN_EMAIL=demo@takagelokoi.local` in `server/.env`. The seeder is safe to run more than once: it only resets the demo user's own data. The demo credentials are for local development only.

### Useful commands

```bash
# Server unit tests (models, auth middleware, routers)
cd server && npm test

# Lint and build the web app
cd client && npm run lint && npm run build
```

> [!NOTE]
> The login token is kept in memory, not in `localStorage`, so refreshing the page signs you out. The trade-off is that the token isn't exposed to scripts that read storage.

## Project structure

```text
TakaGeloKoi-/
├── client/                    # React 18 + Vite web app
│   ├── src/
│   │   ├── api/client.js      # fetch wrapper that adds the Bearer token
│   │   ├── components/        # Navbar (with calculator), TransactionForm, TransactionList
│   │   ├── hooks/             # useTransactions, useAccounts, useCategories, useProfile
│   │   ├── pages/             # Dashboard, Income, Expense, Transfer, Reports, budgets, ...
│   │   └── styles.css         # Design tokens and all component styles
│   └── eslint.config.js
├── server/                    # Express 4 API
│   ├── src/
│   │   ├── config/db.js       # Mongoose connection
│   │   ├── middleware/auth.js # JWT verification
│   │   ├── models/            # 8 Mongoose models
│   │   ├── routes/            # 11 routers
│   │   └── server.js          # App entry point
│   ├── scripts/seed.js        # Demo data
│   └── test/                  # node --test unit tests
├── docs/                      # SRS, ERD, UML, DFD, architecture, API docs
│   └── screenshots/
└── .github/                   # CI/CD workflow, issue and PR templates
```

## API overview

All endpoints are under `/api`. Routes marked 🔒 need a `Authorization: Bearer <token>` header. The [full API reference](docs/07-api-reference.md) lists parameters and error codes for every endpoint.

<details>
<summary><b>Show endpoints</b></summary>

| Area | Method and endpoint |
| --- | --- |
| **Health** | `GET /health` |
| **Auth** | `POST /auth/register` · `POST /auth/login` |
| **Password reset** | `POST /password/request` · `POST /password/confirm` |
| **Profile** | 🔒 `GET /profile` · 🔒 `PUT /profile` · 🔒 `DELETE /profile` |
| **Transactions** | 🔒 `GET /transactions` · 🔒 `POST /transactions` · 🔒 `PUT /transactions/:id` · 🔒 `DELETE /transactions/:id` · 🔒 `GET /transactions/summary/month` |
| **Transfers** | 🔒 `POST /transfers` |
| **Accounts** | 🔒 `GET /accounts` · 🔒 `POST /accounts` · 🔒 `DELETE /accounts/:id` |
| **Categories** | 🔒 `GET /categories` · 🔒 `POST /categories` · 🔒 `DELETE /categories/:id` |
| **Budgets** | 🔒 `GET /budgets` · 🔒 `POST /budgets` · 🔒 `DELETE /budgets/:id` |
| **Recurring** | 🔒 `GET /recurring` · 🔒 `POST /recurring` · 🔒 `DELETE /recurring/:id` |
| **Export** | 🔒 `GET /export?format=csv\|pdf&range=hour\|week\|month\|year\|all` |
| **Admin** | 🔒 `GET /admin/logins` (owner only) |

</details>

## CI/CD

The [**CI/CD workflow**](.github/workflows/ci-cd.yml) runs on GitHub Actions:

```mermaid
flowchart LR
    P([push / pull request]) --> FE[Client<br/>ESLint · Vite build]
    P --> BE[Server<br/>node --test · Node 22 / 24]
    FE --> G{main branch and<br/>DEPLOY_ENABLED?}
    BE --> G
    G -- yes --> D[Deploy over SSH<br/>upload · npm ci · restart]
    G -- no --> S[Skip deploy]
```

| Stage | Runs on | What it does |
| --- | --- | --- |
| **CI: client** | Every push and pull request | Installs with `npm ci`, lints with ESLint, builds with Vite and uploads `client/dist` as an artifact |
| **CI: server** | Every push and pull request | Runs the unit tests on a Node.js 22 / 24 matrix and checks the syntax of every server file |
| **CD: deploy** | `main`, after both CI jobs pass | Reuses the CI build, uploads a release over SSH, installs production dependencies and restarts the API |

Deployment is controlled by repository settings, not code. It runs only when the repository variable `DEPLOY_ENABLED` is `true`, using the `DEPLOY_USER`, `DEPLOY_HOST` and `DEPLOY_PATH` variables and the `SSH_PRIVATE_KEY` secret.

### Hosting

| Part | Host | How it deploys |
| --- | --- | --- |
| Web app | [Netlify](https://takagelokoi.netlify.app) | Netlify's GitHub integration builds `client/` on every push to `main`, and posts a deploy preview on every pull request |
| API | Render (`takagelokoi.onrender.com`) | Render web service, currently **suspended** |

> [!NOTE]
> The API service on Render is suspended at the moment, so the live web app loads but can't sign in. Run it locally with the [demo data](#demo-account) to try every feature. The SSH deploy stage in the workflow is there for a self-hosted server. `DEPLOY_ENABLED` is unset, so that stage is skipped, while CI still runs on every change.

## Authors

<table>
<tr>
<td align="center" width="160">
<a href="https://github.com/mubasshirahin">
<img src="https://github.com/mubasshirahin.png" width="90" alt="Mubasshir Ahin" /><br />
<sub><b>Mubasshir Ahin</b></sub>
</a>
</td>
</tr>
</table>

---

<div align="center">

If TakaGeloKoi helped you find out where your Taka went, consider giving it a ⭐

</div>
