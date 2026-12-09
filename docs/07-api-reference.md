# 7. API reference

[← Docs index](README.md)

- **Base URL:** `http://localhost:5000/api` (set with `PORT`)
- **Format:** JSON request and response bodies, except export, which returns a file
- **Auth:** 🔒 endpoints need `Authorization: Bearer <JWT>`. Tokens come from register or login and expire after 7 days.
- **Ownership:** every 🔒 endpoint reads and writes only the signed-in user's documents. Another user's ID returns `404 Not found`.

### Common errors

| Status | Body | When |
| --- | --- | --- |
| `400` | `{ "message": "..." }` | Validation failed (the message says which field) |
| `401` | `{ "message": "Missing token" }` | No `Bearer` header on a 🔒 endpoint |
| `401` | `{ "message": "Invalid token" }` | Bad signature or expired token |
| `404` | `{ "message": "Not found" }` | The document doesn't exist or isn't yours |
| `500` | `{ "message": "Server error" }` | Unexpected error |

---

## Health

### `GET /health`
Returns `{ "ok": true }`. No auth.

## Auth

### `POST /auth/register`
| Body | Type | Required |
| --- | --- | :---: |
| `name` | string | ✅ |
| `email` | string | ✅ |
| `password` | string | ✅ |

**201** `{ "token": "<jwt>" }`. Also creates a `Cash` account.
**Errors:** `400 Name, email, and password required` · `409 Email already in use`

### `POST /auth/login`
| Body | Type | Required |
| --- | --- | :---: |
| `email` | string | ✅ |
| `password` | string | ✅ |

**200** `{ "token": "<jwt>" }`. Every attempt is written to the login audit.
**Errors:** `400 Email and password required` · `401 Invalid credentials`

## Password reset

### `POST /password/request`
Body: `{ "email" }`.
**200** `{ "ok": true }` whether or not the email exists. When `NODE_ENV` isn't `production` and the user exists, the response also has `devToken`.
**Errors:** `400 Email is required`

### `POST /password/confirm`
| Body | Type | Required | Rule |
| --- | --- | :---: | --- |
| `email` | string | ✅ | |
| `token` | string | ✅ | From the request step, valid for 15 minutes |
| `newPassword` | string | ✅ | At least 6 characters |

**200** `{ "ok": true }`
**Errors:** `400 Missing required fields` · `400 Password must be at least 6 characters` · `400 Invalid token` · `400 Invalid or expired token`

## Profile 🔒

### `GET /profile`
**200** `{ _id, email, name, phone, photoUrl, currency }`

### `PUT /profile`
Body (all optional strings): `name`, `phone`, `photoUrl`, `currency`. Values are trimmed.
**200** the updated profile.

### `DELETE /profile`
Deletes the user and their accounts, categories, transactions, login audit rows and reset tokens.
**200** `{ "ok": true }`

## Transactions 🔒

### `GET /transactions`
**200** all of the user's transactions, newest `date` first.

### `POST /transactions`
| Body | Type | Required | Rule |
| --- | --- | :---: | --- |
| `type` | string | ✅ | `income` or `expense` |
| `amount` | number | ✅ | ≥ 0 |
| `category` | string | ✅ | |
| `account` | string | ✅ | |
| `date` | date string | ✅ | |
| `note` | string | | |

**201** the created transaction.
**Errors:** `400 Missing required fields`

### `PUT /transactions/:id`
Body: any transaction fields to change. **200** the updated transaction. **Errors:** `404`

### `DELETE /transactions/:id`
**200** `{ "ok": true }`. **Errors:** `404`

### `GET /transactions/summary/month`
| Query | Required | Example |
| --- | :---: | --- |
| `month` | ✅ | `2026-12` |

**200** `{ "month": "2026-12", "income": 53000, "expense": 38400, "net": 14600 }` (UTC month).
**Errors:** `400 month is required (YYYY-MM)`

## Transfers 🔒

### `POST /transfers`
| Body | Type | Required | Rule |
| --- | --- | :---: | --- |
| `fromAccount` | string | ✅ | Name of one of your accounts |
| `toAccount` | string | ✅ | A different account of yours |
| `amount` | number | ✅ | > 0 |
| `date` | date string | ✅ | |
| `note` | string | | |

**201** `{ "outgoing": Transaction, "incoming": Transaction }`. Both use category `Transfer`.
**Errors:** `400 Missing required fields` · `400 Accounts must be different` · `400 Amount must be greater than 0` · `400 Account not found`

## Accounts 🔒

### `GET /accounts`
**200** the user's accounts sorted by name. If the user has none, a `Cash` account is created first.

### `POST /accounts`
Body: `{ "name" }`. **201** the account.
**Errors:** `400 Account name is required` · `409 Account already exists`

### `DELETE /accounts/:id`
**200** `{ "ok": true }`. **Errors:** `404`

## Categories 🔒

### `GET /categories`
| Query | Required | Values |
| --- | :---: | --- |
| `type` | | `income` or `expense`. Omit to get both |

**200** categories sorted by name.

### `POST /categories`
Body: `{ "type": "income" \| "expense", "name" }`. **201** the category.
**Errors:** `400 Type and name are required` · `400 Invalid type` · `409 Category already exists`

### `DELETE /categories/:id`
**200** `{ "ok": true }`. **Errors:** `404`

## Budgets 🔒

### `GET /budgets`
| Query | Required | Values |
| --- | :---: | --- |
| `type` | ✅ | `daily` or `monthly` |
| `year` | ✅ | For example `2026` |

**200** budgets sorted by month.
**Errors:** `400 Invalid budget type` · `400 Invalid year`

### `POST /budgets`
| Body | Type | Required | Rule |
| --- | --- | :---: | --- |
| `type` | string | ✅ | `daily` or `monthly` |
| `year` | number | ✅ | |
| `month` | number | ✅ | 0–11 |
| `amount` | number | ✅ | > 0 |

Creates or replaces the budget for that user, type, year and month. **201** the budget.
**Errors:** `400 Invalid budget type` · `400 Invalid year` · `400 Invalid month` · `400 Amount must be greater than 0`

### `DELETE /budgets/:id`
**200** `{ "ok": true }`. **Errors:** `404`

## Recurring 🔒

### `GET /recurring`
**200** recurring items, newest first.

### `POST /recurring`
| Body | Type | Required | Rule |
| --- | --- | :---: | --- |
| `type` | string | ✅ | `income` or `expense` |
| `amount` | number | ✅ | > 0 |
| `category` | string | ✅ | |
| `account` | string | ✅ | |
| `frequency` | string | ✅ | `daily`, `weekly`, `monthly`, `custom`, `yearly` |
| `intervalMonths` | number | for `custom` | ≥ 1 (defaults to 1) |
| `startDate` | date string | ✅ | |
| `note` | string | | |

**201** the item.
**Errors:** `400 Invalid type` · `400 Invalid frequency` · `400 Amount must be greater than 0` · `400 Category is required` · `400 Account is required` · `400 Start date is required` · `400 Custom interval is required`

### `DELETE /recurring/:id`
**200** `{ "ok": true }`. **Errors:** `404`

## Export 🔒

### `GET /export`
| Query | Default | Values |
| --- | --- | --- |
| `format` | `csv` | `csv` or `pdf` |
| `range` | `all` | `hour`, `week`, `month`, `year`, `all` |

**200** a file download named `transactions-<range>.<format>`.
- **CSV** columns: `date, type, amount, category, account, note`
- **PDF** columns: Date, Type, Category, Account, Amount, Balance (`before -> after`). Income rows are green, expense rows red and transfer rows grey.

## Admin 🔒

### `GET /admin/logins`
Only for the user whose email equals `ADMIN_EMAIL`.

| Query | Default | Max |
| --- | --- | --- |
| `limit` | 100 | 500 |

**200** login attempts, newest first: `{ userId, email, success, ip, userAgent, createdAt }`.
**Errors:** `403 Admin access not configured` · `403 Forbidden`
