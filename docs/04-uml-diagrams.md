# 4. UML diagrams

[← Docs index](README.md)

## 1. Class diagrams

### 1.1 Domain model

Each class is a Mongoose model in [`server/src/models`](../server/src/models).

```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String email
        +String passwordHash
        +String name
        +String phone
        +String photoUrl
        +String currency
    }
    class Account {
        +ObjectId userId
        +String name
    }
    class Category {
        +ObjectId userId
        +CategoryType type
        +String name
    }
    class Transaction {
        +ObjectId userId
        +EntryType type
        +Number amount
        +String category
        +String account
        +Date date
        +String note
    }
    class Budget {
        +ObjectId userId
        +BudgetType type
        +Number year
        +Number month
        +Number amount
    }
    class RecurringItem {
        +ObjectId userId
        +EntryType type
        +Number amount
        +String category
        +String account
        +Frequency frequency
        +Number intervalMonths
        +Date startDate
        +String note
    }
    class LoginAudit {
        +ObjectId userId
        +String email
        +Boolean success
        +String ip
        +String userAgent
    }
    class PasswordReset {
        +ObjectId userId
        +String tokenHash
        +Date expiresAt
    }
    class EntryType {
        <<enumeration>>
        income
        expense
    }
    class BudgetType {
        <<enumeration>>
        daily
        monthly
    }
    class Frequency {
        <<enumeration>>
        daily
        weekly
        monthly
        custom
        yearly
    }

    User "1" --> "1..*" Account : owns
    User "1" --> "*" Category : defines
    User "1" --> "*" Transaction : records
    User "1" --> "*" Budget : sets
    User "1" --> "*" RecurringItem : plans
    User "0..1" --> "*" LoginAudit : logged in
    User "1" --> "*" PasswordReset : requests
    Transaction ..> Account : account name
    Transaction ..> Category : category name
    Transaction --> EntryType
    RecurringItem --> Frequency
    Budget --> BudgetType
```

### 1.2 API layer

The Express app mounts one router per resource. Every router except `auth` and `passwordReset` runs the `auth` middleware first.

```mermaid
classDiagram
    class ExpressApp {
        +cors()
        +json()
        +listen(port)
    }
    class AuthMiddleware {
        +auth(req, res, next)
    }
    class AuthRouter {
        +POST register
        +POST login
        -signToken(userId)
        -logLoginAttempt()
    }
    class PasswordResetRouter {
        +POST request
        +POST confirm
        -hashToken(token)
    }
    class TransactionsRouter {
        +GET list
        +POST create
        +PUT update
        +DELETE remove
        +GET summaryMonth
    }
    class TransfersRouter {
        +POST create
    }
    class AccountsRouter {
        +GET list
        +POST create
        +DELETE remove
    }
    class CategoriesRouter {
        +GET list
        +POST create
        +DELETE remove
    }
    class BudgetsRouter {
        +GET list
        +POST upsert
        +DELETE remove
    }
    class RecurringRouter {
        +GET list
        +POST create
        +DELETE remove
    }
    class ProfileRouter {
        +GET read
        +PUT update
        +DELETE removeAccount
    }
    class ExportRouter {
        +GET export
        -getRangeStart(range)
        -toCsv(rows)
    }
    class AdminRouter {
        +GET logins
        -requireAdmin()
    }

    ExpressApp --> AuthRouter
    ExpressApp --> PasswordResetRouter
    ExpressApp --> TransactionsRouter
    ExpressApp --> TransfersRouter
    ExpressApp --> AccountsRouter
    ExpressApp --> CategoriesRouter
    ExpressApp --> BudgetsRouter
    ExpressApp --> RecurringRouter
    ExpressApp --> ProfileRouter
    ExpressApp --> ExportRouter
    ExpressApp --> AdminRouter
    TransactionsRouter ..> AuthMiddleware : uses
    TransfersRouter ..> AuthMiddleware : uses
    AccountsRouter ..> AuthMiddleware : uses
    CategoriesRouter ..> AuthMiddleware : uses
    BudgetsRouter ..> AuthMiddleware : uses
    RecurringRouter ..> AuthMiddleware : uses
    ProfileRouter ..> AuthMiddleware : uses
    ExportRouter ..> AuthMiddleware : uses
    AdminRouter ..> AuthMiddleware : uses
```

## 2. Sequence diagrams

### 2.1 Register

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant UI as React SPA
    participant API as Express API
    participant DB as MongoDB
    V->>UI: Name, email, password
    UI->>API: POST /api/auth/register
    API->>DB: findOne(email lowercased)
    alt email exists
        API-->>UI: 409 Email already in use
    else new email
        API->>API: bcrypt.hash(password, 10)
        API->>DB: insert User
        API->>DB: insert Account "Cash"
        API->>API: sign JWT (sub = userId, 7d)
        API-->>UI: 201 token
        UI->>UI: keep token in memory, go to /dashboard
    end
```

### 2.2 Log in with audit

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant UI as React SPA
    participant API as Express API
    participant DB as MongoDB
    V->>UI: Email, password
    UI->>API: POST /api/auth/login
    API->>DB: findOne(email)
    alt no user
        API->>DB: insert LoginAudit (success = false)
        API-->>UI: 401 Invalid credentials
    else user found
        API->>API: bcrypt.compare
        alt wrong password
            API->>DB: insert LoginAudit (userId, success = false)
            API-->>UI: 401 Invalid credentials
        else correct
            API->>DB: insert LoginAudit (userId, success = true)
            API-->>UI: 200 token
        end
    end
```

### 2.3 Transfer between accounts

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as Transfer page
    participant MW as auth middleware
    participant API as transfers router
    participant DB as MongoDB
    U->>UI: From Bank, to Cash, 10000
    UI->>MW: POST /api/transfers (Bearer JWT)
    MW->>MW: jwt.verify → req.user.id
    MW->>API: next()
    API->>API: accounts differ? amount > 0?
    API->>DB: Account.find(userId, name in [from, to])
    alt fewer than 2 found
        API-->>UI: 400 Account not found
    else both found
        API->>DB: insert Transaction (expense, from, "Transfer")
        API->>DB: insert Transaction (income, to, "Transfer")
        API-->>UI: 201 outgoing, incoming
    end
```

### 2.4 Export as PDF

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as Export page
    participant API as export router
    participant DB as MongoDB
    participant PDF as PDFKit
    U->>UI: Format PDF, range month
    UI->>API: GET /api/export?format=pdf&range=month
    API->>API: start = now minus 1 month
    API->>DB: Transaction.find(userId, date >= start)
    API->>API: sort ascending, compute running balance
    API->>PDF: new PDFDocument, pipe to response
    loop each transaction
        API->>PDF: draw row (green income, red expense, grey transfer)
    end
    PDF-->>UI: application/pdf (transactions-month.pdf)
    UI-->>U: browser downloads the file
```

### 2.5 Password reset

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant UI as React SPA
    participant API as password router
    participant DB as MongoDB
    V->>UI: Forgot password (email)
    UI->>API: POST /api/password/request
    API->>DB: findOne(email)
    alt user exists
        API->>API: token = 20 random bytes (hex)
        API->>DB: insert PasswordReset (sha256(token), now + 15 min)
    end
    API-->>UI: 200 ok (+ devToken when not in production)
    V->>UI: Email, token, new password
    UI->>API: POST /api/password/confirm
    API->>DB: find reset (userId, tokenHash, expiresAt > now)
    alt not found or expired
        API-->>UI: 400 Invalid or expired token
    else valid
        API->>DB: update User.passwordHash (bcrypt)
        API->>DB: delete all PasswordReset for user
        API-->>UI: 200 ok
    end
```

## 3. Activity diagrams

### 3.1 Add an income or expense

```mermaid
flowchart TD
    A([Start]) --> B[Open Income or Expense page]
    B --> C[Load accounts and categories]
    C --> D[Enter amount, category, account, date, note]
    D --> E{All required fields filled?}
    E -- no --> F[Show error] --> D
    E -- yes --> G[POST /api/transactions]
    G --> H{Server response}
    H -- 400 / 500 --> F
    H -- 201 --> I[Add to list]
    I --> J[Dashboard, reports and calendar include it]
    J --> K([End])
```

### 3.2 Set a monthly budget

```mermaid
flowchart TD
    A([Start]) --> B[Open Monthly budget]
    B --> C[Pick a year]
    C --> D["GET /api/budgets?type=monthly&year=YYYY"]
    D --> E[Show 12 months with saved amounts]
    E --> F[Select a month and edit its amount]
    F --> G{"Amount empty or ≤ 0?"}
    G -- yes --> X{Budget saved before?}
    X -- yes --> H["DELETE /api/budgets/:id"]
    X -- no --> L
    G -- no --> K["POST /api/budgets (upsert on user, type, year, month)"]
    H --> L[Update the month on screen]
    K --> L
    L --> M([End])
```

## 4. State machines

The models have no `status` field. These diagrams show the life cycle of the three things in the system that do change state.

### 4.1 User session

```mermaid
stateDiagram-v2
    [*] --> Anonymous
    Anonymous --> Authenticated : register or login (201 / 200 + JWT)
    Anonymous --> Anonymous : wrong credentials (401, audited)
    Authenticated --> Authenticated : API call with valid JWT
    Authenticated --> Anonymous : logout
    Authenticated --> Anonymous : page refresh (token held in memory)
    Authenticated --> Expired : 7 days pass
    Expired --> Anonymous : next API call returns 401
    Authenticated --> Deleted : DELETE /api/profile
    Deleted --> [*]
```

### 4.2 Password reset token

```mermaid
stateDiagram-v2
    [*] --> Issued : POST /password/request (known email)
    Issued --> Used : POST /password/confirm with matching token before expiresAt
    Issued --> Expired : 15 minutes pass
    Issued --> Revoked : another token for the same user is used
    Expired --> Expired : confirm attempt returns 400
    Used --> [*] : all of the user's tokens deleted
    Revoked --> [*]
```

### 4.3 Recurring item

```mermaid
stateDiagram-v2
    [*] --> Validating : POST /api/recurring
    Validating --> Rejected : bad type, frequency, amount, or missing fields
    Validating --> Active : saved
    Rejected --> [*]
    state Active {
        [*] --> Listed
        Listed --> Listed : next date = startDate + one period
    }
    Active --> Removed : DELETE /api/recurring/:id
    Removed --> [*]
```
