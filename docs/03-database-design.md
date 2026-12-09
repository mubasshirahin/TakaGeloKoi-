# 3. Database design

[← Docs index](README.md)

TakaGeloKoi stores its data in **MongoDB** through **Mongoose 8**. There are eight collections, one per model in [`server/src/models`](../server/src/models). Every model uses `{ timestamps: true }`, so each document also has `createdAt` and `updatedAt`.

## Entity relationship diagram

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string email UK "lowercase, trimmed"
        string passwordHash "bcrypt"
        string name
        string phone
        string photoUrl
        string currency "default BDT"
        date createdAt
        date updatedAt
    }
    ACCOUNT {
        ObjectId _id PK
        ObjectId userId FK
        string name "unique per user"
        date createdAt
        date updatedAt
    }
    CATEGORY {
        ObjectId _id PK
        ObjectId userId FK
        string type "income | expense"
        string name "unique per user + type"
        date createdAt
        date updatedAt
    }
    TRANSACTION {
        ObjectId _id PK
        ObjectId userId FK
        string type "income | expense"
        number amount "min 0"
        string category "category name or Transfer"
        string account "account name"
        date date
        string note
        date createdAt
        date updatedAt
    }
    BUDGET {
        ObjectId _id PK
        ObjectId userId FK
        string type "daily | monthly"
        number year
        number month "0 to 11"
        number amount "min 0"
        date createdAt
        date updatedAt
    }
    RECURRING_ITEM {
        ObjectId _id PK
        ObjectId userId FK
        string type "income | expense"
        number amount "min 0"
        string category
        string account
        string frequency "daily | weekly | monthly | custom | yearly"
        number intervalMonths "custom only, min 1"
        date startDate
        string note
        date createdAt
        date updatedAt
    }
    LOGIN_AUDIT {
        ObjectId _id PK
        ObjectId userId FK "optional"
        string email
        boolean success
        string ip
        string userAgent
        date createdAt
        date updatedAt
    }
    PASSWORD_RESET {
        ObjectId _id PK
        ObjectId userId FK
        string tokenHash "SHA-256"
        date expiresAt
        date createdAt
        date updatedAt
    }

    USER ||--o{ ACCOUNT : owns
    USER ||--o{ CATEGORY : defines
    USER ||--o{ TRANSACTION : records
    USER ||--o{ BUDGET : sets
    USER ||--o{ RECURRING_ITEM : plans
    USER |o--o{ LOGIN_AUDIT : "is logged in"
    USER ||--o{ PASSWORD_RESET : requests
    ACCOUNT ||..o{ TRANSACTION : "named in"
    CATEGORY ||..o{ TRANSACTION : "named in"
    ACCOUNT ||..o{ RECURRING_ITEM : "named in"
```

Solid lines are real `ObjectId` references (`ref: "User"`). Dotted lines are **soft references**: a transaction stores the account and category **by name**, not by ID.

## Cardinalities

| Relationship | Cardinality | Enforced by |
| --- | --- | --- |
| User → Account | 1 to many (at least 1 after registration) | `userId` ref; a Cash account is created at sign-up and re-created by `GET /accounts` if none exist |
| User → Category | 1 to many | `userId` ref |
| User → Transaction | 1 to many | `userId` ref |
| User → Budget | 1 to many, at most 24 per year (12 daily + 12 monthly) | Unique index `(userId, type, year, month)` |
| User → RecurringItem | 1 to many | `userId` ref |
| User → LoginAudit | 0 or 1 to many | `userId` is optional, because a failed login for an unknown email has no user |
| User → PasswordReset | 1 to many | `userId` ref; all rows are deleted after a successful reset |
| Account → Transaction | 1 to many, by name | Application logic only |
| Category → Transaction | 1 to many, by name | Application logic only |

## Data dictionary

### users

| Field | Type | Required | Default | Notes |
| --- | --- | :---: | --- | --- |
| `email` | String | ✅ | | Unique, lower case, trimmed |
| `passwordHash` | String | ✅ | | bcrypt hash, cost 10 |
| `name` | String | | `""` | Required by the register endpoint |
| `phone` | String | | `""` | |
| `photoUrl` | String | | `""` | Link to an image |
| `currency` | String | | `"BDT"` | Stored for the profile; the UI formats amounts as BDT |

### accounts

| Field | Type | Required | Notes |
| --- | --- | :---: | --- |
| `userId` | ObjectId → users | ✅ | Indexed |
| `name` | String | ✅ | Trimmed. Unique with `userId` |

### categories

| Field | Type | Required | Notes |
| --- | --- | :---: | --- |
| `userId` | ObjectId → users | ✅ | Indexed |
| `type` | String enum | ✅ | `income`, `expense` |
| `name` | String | ✅ | Trimmed. Unique with `userId` and `type` |

### transactions

| Field | Type | Required | Notes |
| --- | --- | :---: | --- |
| `userId` | ObjectId → users | ✅ | Indexed |
| `type` | String enum | ✅ | `income`, `expense` |
| `amount` | Number | ✅ | `min: 0` |
| `category` | String | ✅ | Category name. Transfers use `Transfer` |
| `account` | String | ✅ | Account name |
| `date` | Date | ✅ | Date the money moved |
| `note` | String | | Default `""` |

### budgets

| Field | Type | Required | Notes |
| --- | --- | :---: | --- |
| `userId` | ObjectId → users | ✅ | Indexed |
| `type` | String enum | ✅ | `daily`, `monthly` |
| `year` | Number | ✅ | For example `2026` |
| `month` | Number | ✅ | `0` (January) to `11` (December) |
| `amount` | Number | ✅ | `min: 0`. The API also rejects `0` |

### recurringitems

| Field | Type | Required | Notes |
| --- | --- | :---: | --- |
| `userId` | ObjectId → users | ✅ | Indexed |
| `type` | String enum | ✅ | `income`, `expense` |
| `amount` | Number | ✅ | `min: 0`. The API also rejects `0` |
| `category` | String | ✅ | |
| `account` | String | ✅ | |
| `frequency` | String enum | ✅ | `daily`, `weekly`, `monthly`, `custom`, `yearly` |
| `intervalMonths` | Number | | `null` unless `frequency = custom`, then `≥ 1` |
| `startDate` | Date | ✅ | |
| `note` | String | | Default `""` |

### loginaudits

| Field | Type | Required | Notes |
| --- | --- | :---: | --- |
| `userId` | ObjectId → users | | Indexed. Empty for an unknown email |
| `email` | String | ✅ | Indexed, lower case |
| `success` | Boolean | ✅ | Indexed |
| `ip` | String | | From `req.ip` |
| `userAgent` | String | | From the `User-Agent` header |

### passwordresets

| Field | Type | Required | Notes |
| --- | --- | :---: | --- |
| `userId` | ObjectId → users | ✅ | Indexed |
| `tokenHash` | String | ✅ | Indexed. SHA-256 of the token; the plain token is never stored |
| `expiresAt` | Date | ✅ | Indexed. 15 minutes after creation |

## Normalization

MongoDB is a document store, but the schema still follows the ideas of normal forms:

- **1NF**: every field holds one atomic value. There are no arrays or embedded lists.
- **2NF**: every collection has a single-field primary key (`_id`), so there are no partial dependencies.
- **3NF, with one deliberate exception**: user details live only in `users`, and every other collection holds just `userId`. The exception is that `transactions` and `recurringitems` store the **account and category name** instead of an ID. This keeps exports and reports simple (no joins are needed to print a row) and lets a transfer use the synthetic category `Transfer`, which has no category document. The cost is that renaming an account or category would not update old transactions. The app has no rename feature, so this doesn't happen today.

## Indexes and constraints

| Collection | Index | Type | Purpose |
| --- | --- | --- | --- |
| users | `email` | Unique | One account per email |
| accounts | `userId` | Single | List a user's accounts |
| accounts | `(userId, name)` | Unique compound | No duplicate account names per user |
| categories | `userId` | Single | List a user's categories |
| categories | `(userId, type, name)` | Unique compound | No duplicate category names per type |
| transactions | `userId` | Single | Every transaction query filters by user |
| budgets | `userId` | Single | |
| budgets | `(userId, type, year, month)` | Unique compound | One budget per month, and upsert target |
| recurringitems | `userId` | Single | |
| loginaudits | `userId`, `email`, `success` | Single (×3) | Filter the audit by user, email or result |
| passwordresets | `userId`, `tokenHash`, `expiresAt` | Single (×3) | Look up a token and check its expiry |

Schema-level validation covers `required`, `enum`, `min`/`max`, `trim` and `lowercase`. The routes add the checks that Mongoose can't express, such as "amount must be greater than 0" and "accounts must be different".
