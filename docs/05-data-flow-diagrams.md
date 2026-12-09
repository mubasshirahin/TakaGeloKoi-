# 5. Data flow diagrams

[← Docs index](README.md)

Notation: rounded boxes are **external entities**, rectangles are **processes**, and cylinders are **data stores** (MongoDB collections).

## Level 0: context diagram

```mermaid
flowchart LR
    V([Visitor])
    U([User])
    O([Owner])
    S[0. TakaGeloKoi system]

    V -- "registration, credentials, reset request" --> S
    S -- "JWT, reset token (dev), errors" --> V
    U -- "transactions, transfers, accounts, categories, budgets, recurring items, profile" --> S
    S -- "balances, charts, reports, CSV and PDF files" --> U
    O -- "audit request" --> S
    S -- "login attempts" --> O
```

## Level 1

```mermaid
flowchart TB
    V([Visitor])
    U([User])
    O([Owner])

    P1[1.0 Authenticate]
    P2[2.0 Manage profile]
    P3[3.0 Record money movements]
    P4[4.0 Manage accounts and categories]
    P5[5.0 Plan budgets and recurring items]
    P6[6.0 Report and export]
    P7[7.0 Audit logins]

    D1[(D1 users)]
    D2[(D2 transactions)]
    D3[(D3 accounts)]
    D4[(D4 categories)]
    D5[(D5 budgets)]
    D6[(D6 recurringitems)]
    D7[(D7 loginaudits)]
    D8[(D8 passwordresets)]

    V -- credentials --> P1
    P1 -- JWT --> V
    P1 <--> D1
    P1 -- attempt --> D7
    P1 <--> D8
    P1 -- "default Cash account" --> D3

    U -- "profile changes" --> P2
    P2 <--> D1
    P2 -- "delete user data" --> D2
    P2 -- "delete user data" --> D3
    P2 -- "delete user data" --> D4

    U -- "income, expense, transfer" --> P3
    P3 -- "check accounts" --> D3
    P3 --> D2

    U -- "names" --> P4
    P4 <--> D3
    P4 <--> D4

    U -- "amounts, frequency" --> P5
    P5 <--> D5
    P5 <--> D6

    U -- "range, format" --> P6
    D2 --> P6
    P6 -- "summaries, CSV, PDF" --> U

    O -- "limit" --> P7
    D1 -- "is ADMIN_EMAIL?" --> P7
    D7 --> P7
    P7 -- "latest attempts" --> O
```

## Level 2

### 3.0 Record money movements

```mermaid
flowchart TB
    U([User])
    D2[(D2 transactions)]
    D3[(D3 accounts)]

    P31[3.1 Verify JWT]
    P32[3.2 Validate entry]
    P33[3.3 Save income or expense]
    P34[3.4 Validate transfer]
    P35[3.5 Create transfer pair]
    P36[3.6 Edit or delete entry]
    P37[3.7 Monthly summary]

    U -- "request + Bearer token" --> P31
    P31 -- "userId" --> P32
    P31 -- "userId" --> P34
    P31 -- "userId" --> P36
    P31 -- "userId, YYYY-MM" --> P37
    P32 -- "valid entry" --> P33
    P33 --> D2
    P34 -- "find from and to" --> D3
    P34 -- "valid transfer" --> P35
    P35 -- "expense on source" --> D2
    P35 -- "income on destination" --> D2
    P36 <--> D2
    D2 -- "aggregate by type" --> P37
    P37 -- "income, expense, net" --> U
```

### 6.0 Report and export

```mermaid
flowchart TB
    U([User])
    D2[(D2 transactions)]

    P61[6.1 Compute range start]
    P62[6.2 Query user transactions]
    P63[6.3 Sort and compute running balance]
    P64[6.4 Build CSV]
    P65[6.5 Draw PDF with PDFKit]
    P66[6.6 Client-side charts]

    U -- "format, range" --> P61
    P61 -- "start date or none" --> P62
    D2 --> P62
    P62 --> P63
    P63 -- "format = csv" --> P64
    P63 -- "format = pdf" --> P65
    P64 -- "transactions-range.csv" --> U
    P65 -- "transactions-range.pdf" --> U
    D2 -- "GET /transactions" --> P66
    P66 -- "dashboard, reports, calendar" --> U
```
