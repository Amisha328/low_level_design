# Vending Machine — Low-Level Design (LLD)

A modular, multi-machine, thread-safe Vending Machine design in TypeScript built with **State**, **Chain of Responsibility (COR)**, **Repository**, and **Service** patterns.

---

## 1. Requirement Clarification Questions (Interview)

Before writing code in an LLD interview, clarify scope and edge cases:

1. **Multi-machine support**: Does a single service/orchestrator manage multiple vending machines identified by `machineId`, or is it a singleton for one machine?
2. **Supported currency & change**: Which coin and note denominations are accepted, and can the machine dispense change across multiple denominations?
3. **Partial vs. atomic transactions**: If exact change is unavailable or dispensing fails mid-way, should the transaction roll back cleanly and refund committed cash?
4. **Session & inventory lifecycle**: What happens if a user cancels before vs. after cash is committed to the machine's `MoneyInventory`? How do admins restock products and cash?
5. **State guardrails**: How should out-of-order operations (e.g., inserting money before selecting a product, or canceling after product dispensing starts) behave?
6. **Concurrency & storage**: Should machine state and inventory access be concurrency-safe, and backed by an in-memory or persistent repository?

---

## 2. Functional & Non-Functional Requirements

### Functional Requirements
* **Machine & Product Catalog**: Manage one or more `VendingMachine` instances (`machineId`, `MachineStatus`, `ProductInventory`, `MoneyInventory`) and catalog items (`Product`: `id`, `name`, `quantity`, `price`).
* **State-Driven Transaction Flow**:
  * `IDLE` $\rightarrow$ Select product (`SELECT_PRODUCT`).
  * `SELECT_PRODUCT` $\rightarrow$ Insert coins/notes (`INSERT_MONEY`) or cancel.
  * `INSERT_MONEY` $\rightarrow$ Transition to `PROCESSING` or cancel.
  * `PROCESSING` $\rightarrow$ Validate denominations (numeric `Coins` / `Notes` enums), product selection, stock availability, and sufficient inserted cash; compute `changeAmount`; commit inserted cash to `MoneyInventory` (tracking `isCashCommittedToInventory`); move to `RETURN_CHANGE`.
  * `RETURN_CHANGE` $\rightarrow$ Check `availableCash` and `canDispense(vm, changeAmount)` via the COR chain; dispense change (`coinsToUse` / `notesToUse` deducted, never `availableCoins - coinsToUse`); roll back and refund if dispensing fails; move to `DISPENSE_PRODUCT`.
  * `DISPENSE_PRODUCT` $\rightarrow$ Decrement product stock (`updateQuantity(productId, -1)`), reset session (`reset()`), and return to `IDLE`.
* **Safe Cancellation & Rollback**: Only deduct coins/notes from `MoneyInventory` during `refundAndResetTransactionSession()` when `isCashCommittedToInventory` is `true`, and filter against valid denominations so invalid inputs never corrupt or crash cash inventory.
* **Admin Operations**: Restock product quantities and cash denominations (`Coins` / `Notes`), and mark machines `OUT_OF_SERVICE` when cash is depleted.

### Non-Functional Requirements
* **Thread Safety / Concurrency**: Protect per-machine state transitions and inventory mutations so concurrent requests across machines or sessions do not race or corrupt balances.
* **Extensibility**: Adding a new coin, note, or dispenser handler should fit cleanly into the enums and COR chain without rewriting core state orchestration.
* **Resilience & Observability**: Guard against invalid state calls, prevent infinite recursion between service and state methods, and surface clear error/rollback states.

---

## 3. Class Diagram

```mermaid
classDiagram
    direction TB

    class Coins {
        <<enumeration>>
        ONE = 1
        TWO = 2
        FIVE = 5
        TEN = 10
    }

    class Notes {
        <<enumeration>>
        TWENTY = 20
        FIFTY = 50
        HUNDRED = 100
    }

    class MachineStatus {
        <<enumeration>>
        IDLE
        SELECT_PRODUCT
        INSERT_MONEY
        PROCESSING
        RETURN_CHANGE
        DISPENSE_PRODUCT
        OUT_OF_SERVICE
    }

    class Product {
        -productId: string
        -productName: string
        -quantity: number
        -price: number
        +getProductId() string
        +getProductName() string
        +getProductQuanity() number
        +getProductPrice() number
        +setQuantity(qty: number) void
    }

    class ProductInventory {
        -inventoryId: string
        -products: Map~string, Product~
        +addProduct(product: Product) void
        +getProduct(productId: string) Product
        +getProductQuanity(productId: string) number
        +updateQuantity(productId: string, delta: number) void
    }

    class MoneyInventory {
        -cashQuantityMap: Map~number, number~
        +getCount(denom: Coins | Notes) number
        +addCount(denom: Coins | Notes, count: number) void
        +deductCount(denom: Coins | Notes, count: number) void
        +getTotalCash() number
    }

    class VendingMachine {
        -machineId: string
        -currentStatus: MachineStatus
        -productInventory: ProductInventory
        -moneyInventory: MoneyInventory
        +getMachineId() string
        +getStatus() MachineStatus
        +setStatus(status: MachineStatus) void
        +getProduct(productId: string) Product
        +restockProducts(productId: string, quantity: number) void
        +restockCash(cash: Coins | Notes, quantity: number) void
        +deductAvailableCash(cash: Coins | Notes, quantity: number) void
        +getMoneyInventory() MoneyInventory
        +getProductInventory() ProductInventory
    }

    class VendingMachineRepository {
        <<interface>>
        +save(machine: VendingMachine) void
        +findById(machineId: string) VendingMachine
    }

    class InMemoryRepo {
        -machines: Map~string, VendingMachine~
        +save(machine: VendingMachine) void
        +findById(machineId: string) VendingMachine
    }

    class VendingMachineService {
        -machine: VendingMachine
        -currentState: VendingMachineState
        -selectedProduct: Product | null
        -insertedCoins: Coins[]
        -insertedNotes: Notes[]
        -changeAmount: number
        -isCashCommittedToInventory: boolean
        +setState(state: VendingMachineState) void
        +selectProduct(productId: string) void
        +insertMoney(coins?: Coins[], notes?: Notes[]) void
        +processTransaction() void
        +returnChange() void
        +dispenseProduct(productId: string) void
        +cancelTransaction() void
        +refundAndResetTransactionSession() void
        +reset() void
    }

    class VendingMachineState {
        <<interface>>
        +selectProduct(productId: string) void
        +insertMoney(coins?: Coins[], notes?: Notes[]) void
        +processTransaction() void
        +dispenseProduct(selectedProductId: string) void
        +returnChange() void
        +cancelTransaction() void
        +getStatus() MachineStatus
    }

    class IdleState
    class SelectProductState
    class InsertMoneyState
    class ProcessRequestState
    class ReturnChangeState
    class DispenseProductState

    class CashDispenser {
        <<interface>>
        +setNextDispenser(next: CashDispenser) void
        +canDispense(vm: VendingMachine, amount: number) boolean
        +dispense(vm: VendingMachine, amount: number) void
    }

    class NoteHundredDispenser
    class NoteFiftyDispenser
    class NoteTwentyDispenser
    class CoinTenDispenser
    class CoinFiveDispenser
    class CoinTwoDispenser
    class CoinOneDispenser

    class CashDispenserChainBuilder {
        +buildChain()$ CashDispenser
    }

    VendingMachine --> MachineStatus
    VendingMachine --> ProductInventory
    VendingMachine --> MoneyInventory
    ProductInventory "1" *-- "*" Product
    MoneyInventory ..> Coins
    MoneyInventory ..> Notes

    VendingMachineRepository <|.. InMemoryRepo
    InMemoryRepo "1" --> "*" VendingMachine
    VendingMachineService --> VendingMachine
    VendingMachineService --> VendingMachineState

    VendingMachineState <|.. IdleState
    VendingMachineState <|.. SelectProductState
    VendingMachineState <|.. InsertMoneyState
    VendingMachineState <|.. ProcessRequestState
    VendingMachineState <|.. ReturnChangeState
    VendingMachineState <|.. DispenseProductState

    CashDispenser <|.. NoteHundredDispenser
    CashDispenser <|.. NoteFiftyDispenser
    CashDispenser <|.. NoteTwentyDispenser
    CashDispenser <|.. CoinTenDispenser
    CashDispenser <|.. CoinFiveDispenser
    CashDispenser <|.. CoinTwoDispenser
    CashDispenser <|.. CoinOneDispenser
```

## 4. SOLID & Object-Oriented Design Principles

* **Single Responsibility Principle (SRP)**:
  * `ProductInventory` and `MoneyInventory` manage stock and cash counts respectively.
  * Each `*State` class encapsulates behavior allowed in that specific machine state.
  * Each `*Dispenser` handles a single denomination step in the change-making chain.
  * `VendingMachineService` coordinates the active machine, current state, and transaction session.
* **Open/Closed Principle (OCP)**:
  * New machine states or new coin/note dispensers can be added by implementing `VendingMachineState` or `CashDispenser` and wiring them into the chain without rewriting existing state/dispenser classes.
* **Liskov Substitution Principle (LSP)**:
  * Any `VendingMachineState` implementation can replace another seamlessly through `VendingMachineService`, and any `CashDispenser` node satisfies the `CashDispenser` contract (`canDispense` / `dispense` / `setNextDispenser`).
* **Interface Segregation Principle (ISP)**:
  * Focused interfaces/contracts (`VendingMachineState`, `CashDispenser`, `VendingMachineRepository`) expose only the methods relevant to that role rather than forcing unrelated methods onto every class.
* **Dependency Inversion Principle (DIP)**:
  * High-level orchestration (`VendingMachineService` and state classes) depends on abstractions (`VendingMachineState`, `CashDispenser`, `VendingMachineRepository`) rather than concrete implementations alone.
* **Encapsulation & Invariant Protection**:
  * Cash and stock mutations go through inventory methods (`addCount`, `deductCount`, `updateQuantity`) that enforce valid denominations, non-negative quantities, and sufficient balances.