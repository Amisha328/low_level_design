# ATM Low-Level Design (LLD) — Interview Recap

A thread-safe, state-driven Low-Level Design of a multi-ATM system in TypeScript built around the **State Pattern**, **Chain of Responsibility**, and **Repository Pattern**, with support for PIN retry limits, compensating transaction rollbacks, and keyed concurrency control.

---

## 1) Problem Statement

Design a scalable, resilient Low-Level Design for an **ATM System** supporting multiple ATMs (`N` machines), card authentication, balance inquiry, cash withdrawal with denomination-based dispensing, error/out-of-service handling, and safe concurrent access across ATMs and bank accounts.

---

## 2) Clarifying Questions & Answers

| # | Clarifying Question | Practical LLD Answer |
| :--- | :--- | :--- |
| 1 | **Single ATM or multiple ATMs (`N` machines)?** | Multiple ATMs managed via a repository (`ATMRepository` / `InMemoryATMRepo`), each with its own `ATMId`, status (`IDLE`, `CARD_INSERTED`, `AUTHENTICATED`, `CHECK_BALANCE`, `DISPENSE_CASH`, `OUT_OF_SERVICE`), and `CashInventory`. |
| 2 | **What operations does a user perform per session?** | Insert card $\rightarrow$ enter PIN $\rightarrow$ select option (Check Balance / Withdraw Cash) $\rightarrow$ execute operation $\rightarrow$ eject card. |
| 3 | **How should cash dispensing work across denominations?** | Use a **Chain of Responsibility** (`2000` $\rightarrow$ `500` $\rightarrow$ `200` $\rightarrow$ `100`). Only dispense if the exact amount can be formed from available note counts (`canDispense`), otherwise reject cleanly without mutating state. |
| 4 | **What happens on wrong PIN entry?** | Allow up to **3 attempts** per card session; stay in `CARD_INSERTED` while attempts remain, reset counter on success or eject, and eject/reset on the 3rd failed attempt. |
| 5 | **What if cash dispensing fails after debiting or partially deducting notes?** | Use a **compensating rollback** in a `try / catch` block to restore the account balance (and any deducted notes) and eject the card cleanly so the user neither loses money nor gets stuck in an invalid state. |
| 6 | **How should concurrency be handled?** | Guard critical sections with keyed locks per `accountNumber` (balance integrity across ATMs/channels) and per `atmId` (ATM session & cash cassette integrity) using consistent lock ordering and `try / finally` cleanup. |

---

## 3) Functional & Non-Functional Requirements

### Functional Requirements
* **Card & Session Lifecycle**: Insert card, verify PIN (up to 3 attempts), select menu options, check account balance, withdraw cash, and eject card.
* **State-Driven Behavior**: Reject or guard invalid actions based on the current ATM state (e.g., entering PIN or dispensing cash before inserting a card).
* **Exact Denomination Cash Dispensing**: Dispense requested cash using available notes in descending order (`₹2000`, `₹500`, `₹200`, `₹100`), verifying exact dispensability first.
* **Out-of-Service & Error Handling**: Detect zero/insufficient ATM cash, insufficient account balance, or non-dispensable amounts, transition to `OUT_OF_SERVICE` when empty, and eject the card safely.
* **Multi-ATM Support**: Retrieve and manage multiple ATMs by `atmId` through a shared repository.

### Non-Functional Requirements
* **Thread / Concurrency Safety**: Prevent double-spending or race conditions on the same `Account` or `ATM` cash inventory under concurrent requests.
* **Atomicity & Consistency**: Roll back account debits if cash dispensing fails mid-way; keep repository state consistent.
* **Modularity & Extensibility**: Decouple state transitions (`State`), denomination rules (`Chain of Responsibility`), and persistence (`Repository`) so new denominations, states, or storage backends can be added with minimal friction.
* **Observability / Clear Feedback**: Log clear status messages for card events, remaining PIN attempts, balances, dispensed notes, and rollbacks.

---

## 4) Class Diagram (Mermaid)

```mermaid
classDiagram
    class Driver {
        +main()$ void
    }

    class ATMMachine {
        -atm: ATM
        -currentState: ATMState
        -currentCard: Card | null
        -atmRepo: ATMRepository
        -pinAttemptsRemaining: number
        +insertCard(card: Card) void
        +enterPin(pin: string) void
        +selectOptions(option: string) void
        +dispenseCash(amount: number) void
        +checkBalance() void
        +ejectCard() void
        +setState(state: ATMState) void
        +setCard(card: Card | null) void
        +getCard() Card | null
        +getATM() ATM
    }

    class ATMState {
        <<interface>>
        +insertCard(card: Card) void
        +enterPin(pin: string) void
        +selectOptions(option: string) void
        +dispenseCash(amount: number) void
        +checkBalance() void
        +ejectCard() void
        +getStatus() ATMStatus
    }

    class IdleState
    class InsertCardState
    class AuthenticatedState
    class CheckBalanceState
    class DispenseCashState

    class ATMStateFactory {
        +getState(status: ATMStatus, machine: ATMMachine)$ ATMState
    }

    class ATM {
        -atmId: string
        -status: ATMStatus
        -cashInventory: CashInventory
        +getATMId() string
        +getCurrentAtmStatus() ATMStatus
        +updateStatus(status: ATMStatus) void
        +getCashAvailable() number
        +getCashInventory() CashInventory
    }

    class CashInventory {
        -notes2000: number
        -notes500: number
        -notes200: number
        -notes100: number
        +getNoteCount(denom: number) number
        +deductNotes(denom: number, count: number) void
    }

    class Card {
        -cardNumber: string
        -pin: string
        -account: Account
        +getPin() string
        +getAccount() Account
    }

    class Account {
        -accountNumber: string
        -holderName: string
        -balance: number
        +getAccountNumber() string
        +getAccountBalance() number
        +setAccountBalance(balance: number) void
    }

    class CashDispenser {
        <<abstract>>
        #nextDispenser?: CashDispenser
        +setNextDispenser(next: CashDispenser) void
        +canDispense(atm: ATM, amount: number) boolean
        +dispense(atm: ATM, amount: number) void
    }

    class TwoThousandCashDispenser
    class FiveHundredCashDispenser
    class TwoHundredCashDispenser
    class OneHundredCashDispenser

    class CashDispenserChainBuilder {
        +getChain() CashDispenser
    }

    class ATMRepository {
        <<interface>>
        +save(atm: ATM) void
        +getATMById(atmId: string) ATM
        +updateATMStatus(atmId: string, status: ATMStatus) void
    }

    class InMemoryATMRepo {
        -atmRepo: Map~string, ATM~
        +save(atm: ATM) void
        +getATMById(atmId: string) ATM
        +updateATMStatus(atmId: string, status: ATMStatus) void
    }

    class SimpleLock {
        -activeKeys: Set~string~
        +acquire(key: string) boolean
        +release(key: string) void
    }

    Driver --> ATMMachine
    Driver --> ATMRepository
    ATMMachine --> ATM
    ATMMachine --> ATMState
    ATMMachine --> ATMStateFactory
    ATMMachine --> ATMRepository
    ATMMachine --> Card
    ATMMachine ..> SimpleLock : guards critical sections

    ATMState <|.. IdleState
    ATMState <|.. InsertCardState
    ATMState <|.. AuthenticatedState
    ATMState <|.. CheckBalanceState
    ATMState <|.. DispenseCashState

    ATM *-- CashInventory
    Card --> Account
    DispenseCashState --> CashDispenser
    CashDispenserChainBuilder --> CashDispenser
    CashDispenser <|-- TwoThousandCashDispenser
    CashDispenser <|-- FiveHundredCashDispenser
    CashDispenser <|-- TwoHundredCashDispenser
    CashDispenser <|-- OneHundredCashDispenser
    ATMRepository <|.. InMemoryATMRepo

```

## 5) Follow-Up Interview Questions & Talking Points

**PIN Retry Logic**
- Track remaining attempts per session (default 3, reset on card insertion, successful auth, or ejection).
- Stay in InsertCardState on wrong attempts while remaining > 0; eject and clear the card when attempts hit 0.

**Concurrency Control (ATM Level & Account Level)**
- Per-Account Lock (account:${accountNumber}): Prevents concurrent withdrawals on the same account across multiple ATMs or channels from racing on balance checks/debits.
- Per-ATM Lock (atm:${atmId}): Prevents concurrent operations on the same ATM from racing on currentState or CashInventory note counts.
- Lock Ordering & Cleanup: Always acquire locks in a fixed order (e.g., Account lock before ATM lock) and release in finally to prevent deadlocks or leaked locks.

**In-Memory vs. Distributed / DB Locking:**
```mermaid
"In production with multiple app instances, an in-memory lock only protects one process—so I'd pair it with a distributed lock (like Redis) or optimistic/pessimistic locking in the database."
```

**Failure & Rollback Atomicity**
- Check preconditions (amount > 0, amount <= availableCash, amount <= availableBalance, chain.canDispense(atm, amount)) before mutating state.
- In try / catch, debit the account, run chain.dispense(...), and if an exception occurs, roll back the account balance (and any deducted notes) and eject the card cleanly.
- Re-check balance/cash/dispensability inside the lock when concurrent requests are possible.

**Other Common Follow-Ups to Be Ready For**
- Why canDispense before dispense? Greedy note deduction can fail on a later denomination even if total cash looks sufficient (e.g., trying to dispense ₹600 when you have 1 x ₹500 and 3 x ₹100 vs. missing smaller notes). Checking first avoids partial note deduction.

- Staying authenticated vs. ejecting after an operation: Transitioning to CheckBalanceState or DispenseCashState can either eject after one action or return to AuthenticatedState so a user can check balance and then withdraw in one session before choosing to eject.

- Where concurrency locks live: Keep lock acquisition and try / finally release in the service/orchestration layer (ATMMachine or a transaction/banking service), not in Driver.

## 6) Common Mistakes & Pitfalls to Avoid

- Creating Separate InMemoryATMRepo Instances: Instantiating new InMemoryATMRepo() inside ATMMachine instead of sharing the populated repository instance causes getATMById(...) to fail with "does not exist."

- Missing break in switch Statements: Forgetting break in AuthenticatedState.selectOptions causes fall-through across cases and throws unintended errors.

- Non-Nullable currentCard Type: Typing currentCard as Card instead of Card | null blocks setCard(null) on card ejection and misses null guards in state classes.

- Infinite while Loop on PIN Retry: Put retry state on the session/machine (pinAttemptsRemaining) and handle one attempt per enterPin(pin) call rather than looping on a static pin argument inside enterPin.

- Wrong Dispense / Debit / Rollback Order: Calling dispense before debiting or forgetting this.ejectCard() inside catch can leave partial note deductions, skip balance restoration, or strand the card in DispenseCashState.

- Putting Concurrency Logic in Driver: Driver is only for simulating test flows; lock acquisition and release belong in the service layer.

- Over-Engineering Locks When Not Needed: A simple SimpleLock (Set<string> + try / finally) or clear explanation of keyed locks + DB/Redis locking is usually clearer in an interview than complex promise chains unless specifically requested.