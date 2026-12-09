# 1. Software Requirements Specification

[← Docs index](README.md)

## 1.1 Problem statement

Most people in Bangladesh keep their money in several places at once: cash in the wallet, a mobile wallet such as bKash, and a bank account. Money moves between them all the time, and small daily spending (rickshaw fares, groceries, mobile recharge) adds up without being noticed. By the end of the month the usual question is *"টাকা গেলো কই?"* ("Where did the Taka go?").

Spreadsheets need discipline, and general-purpose finance apps often assume other currencies and banking habits. A simple, private tracker that thinks in BDT and treats transfers between accounts correctly answers that question directly.

## 1.2 Scope

**In scope**

- Personal accounts with email and password
- Income and expense records with category, account, date and note
- Multiple named accounts per user, and transfers between them
- User-defined income and expense categories
- Daily and monthly budgets per month of a year
- Recurring income and expense items with a computed next date
- Reports, a monthly snapshot, a calendar view and a home dashboard
- CSV and PDF export
- Profile editing, password reset and account deletion
- A login audit visible only to the deployment owner

**Out of scope (current version)**

- Bank or bKash API integration (all entries are manual)
- Shared or family accounts
- Multi-currency conversion (the `currency` profile field is stored, but amounts are displayed in BDT)
- Automatic posting of recurring items
- Sending password reset emails (the token is returned to the client in non-production mode)

## 1.3 Actors

| Actor | Description |
| --- | --- |
| **Visitor** | Not signed in. Can register, log in and reset a password. |
| **User** | A signed-in person managing their own finances. |
| **Owner (admin)** | The user whose email equals the server's `ADMIN_EMAIL`. Has all user abilities plus the login audit. |
| **MongoDB** | External system that stores all data. |

## 1.4 Functional requirements

| ID | Requirement | Source |
| --- | --- | --- |
| FR-01 | A visitor can register with name, email and password. | `routes/auth.js` |
| FR-02 | The system creates a default **Cash** account for every new user. | `routes/auth.js`, `routes/accounts.js` |
| FR-03 | A registered user can log in with email and password and receive a JWT valid for 7 days. | `routes/auth.js` |
| FR-04 | The system records every login attempt (success or failure) with email, IP and user agent. | `routes/auth.js`, `models/LoginAudit.js` |
| FR-05 | A visitor can request a password reset token for an email address. | `routes/passwordReset.js` |
| FR-06 | A visitor can set a new password (at least 6 characters) with a valid, unexpired token. | `routes/passwordReset.js` |
| FR-07 | A user can view and update their name, phone, photo URL and currency. | `routes/profile.js` |
| FR-08 | A user can delete their account. | `routes/profile.js` |
| FR-09 | A user can record an income or expense with amount, category, account, date and an optional note. | `routes/transactions.js` |
| FR-10 | A user can list, edit and delete their transactions. | `routes/transactions.js` |
| FR-11 | A user can get the income, expense and net totals for a given month. | `routes/transactions.js` |
| FR-12 | A user can create, list and delete named accounts. Names are unique per user. | `routes/accounts.js` |
| FR-13 | A user can transfer an amount from one of their accounts to another. | `routes/transfers.js` |
| FR-14 | A user can create, list and delete income and expense categories. Names are unique per user and type. | `routes/categories.js` |
| FR-15 | A user can set one daily and one monthly budget amount for each month of a year. Saving again overwrites it. | `routes/budgets.js` |
| FR-16 | A user can list and delete budgets for a year. | `routes/budgets.js` |
| FR-17 | A user can create a recurring item with frequency daily, weekly, monthly, yearly or custom (every *n* months). | `routes/recurring.js` |
| FR-18 | The system shows the next due date for each recurring item. | `pages/Recurring.jsx` |
| FR-19 | The home page shows the total balance, balance per account, a balance donut and six months of cash flow. | `pages/Dashboard.jsx` |
| FR-20 | The reports page shows totals, a six-month comparison, top categories, balance by account and a spending insight. | `pages/Reports.jsx` |
| FR-21 | The calendar page lists the transactions of a chosen day. | `pages/Calendar.jsx` |
| FR-22 | A user can export transactions as CSV or PDF for the last hour, week, month, year or all time. | `routes/export.js` |
| FR-23 | The PDF export shows a running balance before and after each row. | `routes/export.js` |
| FR-24 | The owner can view the most recent login attempts (default 100, at most 500). | `routes/admin.js` |

## 1.5 Non-functional requirements

| ID | Category | Requirement |
| --- | --- | --- |
| NFR-01 | Security | Passwords are stored only as bcrypt hashes (cost 10). |
| NFR-02 | Security | Every protected endpoint needs a valid JWT signed with `JWT_SECRET`. |
| NFR-03 | Privacy | Every data query is filtered by the authenticated `userId`. |
| NFR-04 | Security | Password reset tokens are stored only as SHA-256 hashes and expire after 15 minutes. |
| NFR-05 | Usability | The UI uses a consistent dark theme and BDT currency formatting, and works on narrow screens. |
| NFR-06 | Reliability | Unexpected errors return `500 {"message": "Server error"}` without leaking stack traces to the client. |
| NFR-07 | Maintainability | The client passes ESLint and the server unit tests pass on Node.js 22 and 24 in CI. |
| NFR-08 | Portability | Configuration is read from environment variables, so the same build runs locally or on a server. |

## 1.6 Business rules

| ID | Rule |
| --- | --- |
| BR-01 | Email addresses are unique and stored in lower case. |
| BR-02 | A transaction's `type` is either `income` or `expense`. |
| BR-03 | Amounts can't be negative. Transfers, budgets and recurring items need an amount greater than 0. |
| BR-04 | A transfer needs two **different** accounts, both owned by the user. |
| BR-05 | A transfer is stored as two transactions with category `Transfer`: an expense from the source and an income to the destination. |
| BR-06 | Account names are unique per user. |
| BR-07 | Category names are unique per user and type. |
| BR-08 | There is at most one budget per user, type, year and month. Months are numbered 0 to 11. |
| BR-09 | A custom recurring frequency needs an interval of at least 1 month. |
| BR-10 | Only the user whose email equals `ADMIN_EMAIL` can read the login audit. If it isn't set, nobody can. |
| BR-11 | A password reset request always answers `ok`, whether or not the email exists. |
| BR-12 | Using a reset token deletes every outstanding reset token for that user. |
