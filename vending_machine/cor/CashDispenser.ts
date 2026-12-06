import { VendingMachine } from "../model/VendingMachine";

export interface CashDispenser {
    setNextDispenser(next: CashDispenser): void;
    canDispense(vendingMachine: VendingMachine, returnCashAmount: number): boolean;
    dispense(vendingMachine: VendingMachine, returnCashAmount: number): void;
}