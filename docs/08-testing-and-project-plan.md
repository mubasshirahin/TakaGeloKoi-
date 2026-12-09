# 8. Testing and project plan

[← Docs index](README.md)

## 1. Test strategy

| Level | Tool | What it covers | Where |
| --- | --- | --- | --- |
| Static analysis | ESLint 9 (`@eslint/js`, `react-hooks`) | Client code quality, hook dependency rules | `client/eslint.config.js` |
| Build check | Vite | The client compiles and bundles | `npm run build` |
| Syntax check | `node --check` | Every server file parses | CI |
| Unit tests | Node's built-in test runner | Schema rules, JWT middleware, router loading | `server/test/*.test.js` |
| Manual / system tests | Browser and seeded demo data | End-to-end flows below | `npm run seed` |

Run the automated checks locally:

```bash
cd server && npm test
cd client && npm run lint && npm run build
```

### 1.1 Automated unit tests

| ID | Test | File | Covers |
| --- | --- | --- | --- |
| UT-01 | User defaults currency to BDT and lowercases email | `models.test.js` | BR-01 |
| UT-02 | Transaction requires type, amount, category, account and date | `models.test.js` | FR-09 |
| UT-03 | Transaction rejects an unknown type and a negative amount | `models.test.js` | BR-02, BR-03 |
| UT-04 | Budget month must be between 0 and 11 | `models.test.js` | BR-08 |
| UT-05 | Category type is limited to income or expense | `models.test.js` | FR-14 |
| UT-06 | RecurringItem accepts the five supported frequencies | `models.test.js` | FR-17 |
| UT-07 | Rejects a request without a bearer token | `auth.test.js` | NFR-02 |
| UT-08 | Rejects a token signed with the wrong secret | `auth.test.js` | NFR-02 |
| UT-09 | Accepts a valid token and sets `req.user.id` | `auth.test.js` | NFR-02, NFR-03 |
| UT-10 | Each of the 11 route modules loads as an Express router | `routes.test.js` | NFR-07 |

### 1.2 System test cases

| ID | Scenario | Steps | Expected result | Covers |
| --- | --- | --- | --- | --- |
| TC-01 | Register | Sign up with name, email, password | Dashboard opens; a Cash account exists | FR-01, FR-02 |
| TC-02 | Duplicate email | Register again with the same email | `Email already in use` | BR-01 |
| TC-03 | Login | Log in as the demo user | Dashboard shows the balances | FR-03 |
| TC-04 | Wrong password | Log in with a wrong password | `Invalid credentials`; a failed row in the login audit | FR-04 |
| TC-05 | Password reset | Request reset, use `devToken`, set a new password | Log in with the new password works; the old token is rejected | FR-05, FR-06, BR-12 |
| TC-06 | Expired token | Use a reset token after 15 minutes | `Invalid or expired token` | NFR-04 |
| TC-07 | Add expense | Add BDT 500 Food from Cash | It appears in the list, dashboard, reports and calendar | FR-09, FR-19–21 |
| TC-08 | Transfer | Transfer BDT 1,000 from Bank to Cash | Total unchanged; Bank −1,000, Cash +1,000 | FR-13, BR-05 |
| TC-09 | Same-account transfer | Transfer from Cash to Cash | `Accounts must be different` | BR-04 |
| TC-10 | Duplicate account | Add an account named `Cash` again | `Account already exists` | BR-06 |
| TC-11 | Monthly budget | Save BDT 35,000 for this month, then save 30,000 | One budget, now 30,000 | FR-15, BR-08 |
| TC-12 | Recurring item | Add monthly rent starting today | Listed with a next date one month later | FR-17, FR-18 |
| TC-13 | CSV export | Export `month` as CSV | File `transactions-month.csv` with six columns | FR-22 |
| TC-14 | PDF export | Export `all` as PDF | Coloured table with a running balance column | FR-22, FR-23 |
| TC-15 | Owner audit | Set `ADMIN_EMAIL` to the demo email; open Login audit | Attempts listed newest first | FR-24 |
| TC-16 | Non-owner audit | Open Login audit as another user | `Forbidden` | BR-10 |
| TC-17 | Isolation | User B calls `DELETE /transactions/<A's id>` | `404 Not found`; A's data unchanged | NFR-03 |
| TC-18 | Delete account | Settings › Danger zone › Delete | User and their data removed; login fails | FR-08 |

## 2. Requirements traceability matrix

| Requirement | Implemented in | Verified by |
| --- | --- | --- |
| FR-01 Register | `routes/auth.js`, `pages/Register.jsx` | TC-01, TC-02 |
| FR-02 Default Cash account | `routes/auth.js`, `routes/accounts.js` | TC-01 |
| FR-03 Login with JWT | `routes/auth.js`, `pages/Login.jsx` | TC-03, UT-09 |
| FR-04 Login audit | `routes/auth.js`, `models/LoginAudit.js` | TC-04 |
| FR-05 Request reset | `routes/passwordReset.js`, `pages/ForgotPassword.jsx` | TC-05 |
| FR-06 Confirm reset | `routes/passwordReset.js`, `pages/ResetPassword.jsx` | TC-05, TC-06 |
| FR-07 Edit profile | `routes/profile.js`, `pages/Profile.jsx` | Manual |
| FR-08 Delete account | `routes/profile.js`, `pages/Settings.jsx` | TC-18 |
| FR-09 Add transaction | `routes/transactions.js`, `components/TransactionForm.jsx` | TC-07, UT-02 |
| FR-10 Edit / delete transaction | `routes/transactions.js` | TC-17 |
| FR-11 Monthly summary | `routes/transactions.js`, `pages/Snapshot.jsx` | Manual |
| FR-12 Accounts | `routes/accounts.js`, `pages/Settings.jsx` | TC-10 |
| FR-13 Transfer | `routes/transfers.js`, `pages/Transfer.jsx` | TC-08, TC-09 |
| FR-14 Categories | `routes/categories.js`, `pages/Settings.jsx` | UT-05 |
| FR-15 Set budget | `routes/budgets.js`, `pages/*Budget.jsx` | TC-11, UT-04 |
| FR-16 List / delete budget | `routes/budgets.js` | TC-11 |
| FR-17 Recurring item | `routes/recurring.js`, `pages/Recurring.jsx` | TC-12, UT-06 |
| FR-18 Next due date | `pages/Recurring.jsx` | TC-12 |
| FR-19 Dashboard | `pages/Dashboard.jsx` | TC-07 |
| FR-20 Reports | `pages/Reports.jsx` | TC-07 |
| FR-21 Calendar | `pages/Calendar.jsx` | TC-07 |
| FR-22 CSV / PDF export | `routes/export.js`, `pages/Export.jsx` | TC-13, TC-14 |
| FR-23 Running balance | `routes/export.js` | TC-14 |
| FR-24 Login audit view | `routes/admin.js`, `pages/AdminLogins.jsx` | TC-15, TC-16 |

## 3. Project schedule

Built from the commit history. The first version was written between 12 and 17 March 2026, and the documentation and CI/CD were added in December 2026.

```mermaid
gantt
    title TakaGeloKoi timeline
    dateFormat YYYY-MM-DD
    axisFormat %d %b

    section Build
    Project setup and initial commit           :done, a1, 2026-03-12, 1d
    Core API, models and auth                  :done, a2, 2026-03-12, 4d
    Pages, budgets, recurring, reports, export :done, a3, 2026-03-13, 5d
    Final commit and responsive navbar         :milestone, m1, 2026-03-17, 0d

    section Quality and docs
    Lint, unit tests and seed data             :done, b1, 2026-12-10, 1d
    README and design documentation            :done, b2, 2026-12-10, 1d
    GitHub Actions CI/CD                       :done, b3, 2026-12-10, 1d
```

## 4. Future work

These are improvements found while documenting the code. None of them are implemented yet.

| Area | Improvement |
| --- | --- |
| Recurring items | Post due items automatically, and compute the *next* date from today instead of one period after `startDate` (today, older items show a date in the past). |
| Data integrity | `PUT /transactions/:id` passes the request body straight to Mongoose; it should allow-list fields so `userId` can't be changed. |
| Data integrity | `DELETE /profile` should also delete the user's budgets and recurring items. |
| Data integrity | Store account and category references by ID, or cascade renames and block deleting an account that still has transactions. |
| Security | Add rate limiting on login and password reset, restrict CORS to the client origin, and add `helmet` headers. |
| Security | Send reset tokens by email instead of returning `devToken`. |
| Sessions | Optional "remember me" with a short-lived access token and an HTTP-only refresh cookie, so a refresh doesn't sign the user out. |
| Currency | Use the profile `currency` field for formatting, or remove it. |
| Testing | Add API integration tests against an in-memory MongoDB, and component tests for the client. |
| Deployment | Resume the Render API (or move it to a self-hosted server and turn on `DEPLOY_ENABLED`), so the Netlify site works again. |
