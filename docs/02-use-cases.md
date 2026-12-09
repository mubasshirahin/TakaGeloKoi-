# 2. Use cases

[← Docs index](README.md)

## Use case diagram

```mermaid
flowchart LR
    V([Visitor])
    U([User])
    O([Owner])

    subgraph TakaGeloKoi
      UC1((Register))
      UC2((Log in))
      UC3((Reset password))
      UC4((Record income / expense))
      UC5((Transfer between accounts))
      UC6((Manage accounts))
      UC7((Manage categories))
      UC8((Set budgets))
      UC9((Plan recurring items))
      UC10((View dashboard and reports))
      UC11((Export CSV / PDF))
      UC12((Manage profile))
      UC13((Delete account))
      UC14((View login audit))
    end

    V --- UC1
    V --- UC2
    V --- UC3
    U --- UC4
    U --- UC5
    U --- UC6
    U --- UC7
    U --- UC8
    U --- UC9
    U --- UC10
    U --- UC11
    U --- UC12
    U --- UC13
    O --- UC14
    O -. "is a" .-> U
    UC5 -. "include" .-> UC4
```

## Actor matrix

| Use case | Visitor | User | Owner |
| --- | :---: | :---: | :---: |
| UC1 Register | ✅ | | |
| UC2 Log in | ✅ | | |
| UC3 Reset password | ✅ | | |
| UC4 Record income or expense | | ✅ | ✅ |
| UC5 Transfer between accounts | | ✅ | ✅ |
| UC6 Manage accounts | | ✅ | ✅ |
| UC7 Manage categories | | ✅ | ✅ |
| UC8 Set budgets | | ✅ | ✅ |
| UC9 Plan recurring items | | ✅ | ✅ |
| UC10 View dashboard, reports, snapshot and calendar | | ✅ | ✅ |
| UC11 Export CSV or PDF | | ✅ | ✅ |
| UC12 Manage profile | | ✅ | ✅ |
| UC13 Delete account | | ✅ | ✅ |
| UC14 View login audit | | | ✅ |

## Detailed use case specifications

### UC1: Register

| | |
| --- | --- |
| **Actor** | Visitor |
| **Precondition** | The email is not registered yet. |
| **Main flow** | 1. The visitor enters name, email and password. 2. The client sends `POST /api/auth/register`. 3. The server hashes the password with bcrypt and creates the user. 4. The server creates a **Cash** account. 5. The server returns a JWT and the client opens the dashboard. |
| **Alternative flows** | 2a. A field is missing → `400`. 3a. The email is taken → `409 Email already in use`. |
| **Postcondition** | The user exists, owns a Cash account and is signed in. |

### UC2: Log in

| | |
| --- | --- |
| **Actor** | Visitor |
| **Main flow** | 1. The visitor enters email and password. 2. The server finds the user and compares the bcrypt hash. 3. The server writes a successful `LoginAudit` row. 4. The server returns a 7-day JWT. |
| **Alternative flows** | 2a. Unknown email or wrong password → a failed `LoginAudit` row and `401 Invalid credentials` (the same message for both cases). |

### UC3: Reset password

| | |
| --- | --- |
| **Actor** | Visitor |
| **Main flow** | 1. The visitor enters their email on *Forgot password*. 2. The server creates a random 40-character token, stores its SHA-256 hash with a 15-minute expiry and answers `ok`. 3. Outside production, the token is returned as `devToken` and shown on screen. 4. The visitor enters email, token and a new password on *Reset password*. 5. The server checks the hash and expiry, saves the new bcrypt hash and deletes all of the user's reset tokens. |
| **Alternative flows** | 1a. Unknown email → still `ok`, and nothing is created. 5a. Wrong or expired token → `400 Invalid or expired token`. 5b. Password shorter than 6 characters → `400`. |

### UC4: Record income or expense

| | |
| --- | --- |
| **Actor** | User |
| **Precondition** | Signed in. At least one account exists. |
| **Main flow** | 1. The user opens *Income* or *Expense*. 2. They pick an amount, category, account and date, and optionally add a note. 3. The client sends `POST /api/transactions`. 4. The server stores the transaction with the user's ID. 5. The list and the dashboard totals update. |
| **Alternative flows** | 3a. A required field is missing → `400 Missing required fields`. |

### UC5: Transfer between accounts

| | |
| --- | --- |
| **Actor** | User |
| **Main flow** | 1. The user picks the source and destination accounts, amount, date and note. 2. The server checks that the accounts differ, the amount is greater than 0 and both accounts belong to the user. 3. The server creates an expense on the source and an income on the destination, both in category `Transfer`. |
| **Alternative flows** | 2a. Same account → `400 Accounts must be different`. 2b. Amount ≤ 0 → `400`. 2c. An account isn't found → `400 Account not found`. |
| **Postcondition** | Total balance is unchanged and the per-account balances move. |

### UC8: Set budgets

| | |
| --- | --- |
| **Actor** | User |
| **Main flow** | 1. The user opens *Daily budget* or *Monthly budget* and picks a year. 2. They enter an amount for a month. 3. The server upserts the budget for (user, type, year, month). |
| **Alternative flows** | 2a. Amount ≤ 0 → `400`. 2b. Month outside 0–11 → `400 Invalid month`. |

### UC11: Export CSV or PDF

| | |
| --- | --- |
| **Actor** | User |
| **Main flow** | 1. The user picks a format (CSV or PDF) and a range (hour, week, month, year or all). 2. The server loads the matching transactions. 3. CSV: the server writes date, type, amount, category, account and note. PDF: the server draws a table with colour-coded rows and a running balance. 4. The browser downloads `transactions-<range>.<format>`. |

### UC14: View login audit

| | |
| --- | --- |
| **Actor** | Owner |
| **Precondition** | `ADMIN_EMAIL` is set and equals the signed-in user's email. |
| **Main flow** | 1. The owner opens *Others › Login audit*. 2. The server returns the latest 200 attempts (the client asks for 200; the server caps it at 500). |
| **Alternative flows** | 1a. `ADMIN_EMAIL` not set → `403 Admin access not configured`. 1b. A different user → `403 Forbidden`. |

## User stories

| ID | As a… | I want to… | So that… |
| --- | --- | --- | --- |
| US-01 | new user | sign up with just my name, email and password | I can start tracking right away |
| US-02 | user | log every expense with a category and account | I can see where my Taka goes |
| US-03 | user | keep Cash, bKash and Bank as separate accounts | I know how much is in each place |
| US-04 | user | record an ATM withdrawal as a transfer | it doesn't look like spending |
| US-05 | user | set a monthly budget | I can tell when I'm overspending |
| US-06 | user | list rent and salary as recurring items | I remember when they're due next |
| US-07 | user | compare this month with last month | I can tell whether I'm improving |
| US-08 | user | export my transactions as a PDF | I can share or print a statement |
| US-09 | user | reset my password if I forget it | I don't lose my data |
| US-10 | user | delete my account | my financial data doesn't stay on the server |
| US-11 | owner | see failed login attempts | I can spot someone guessing passwords |
