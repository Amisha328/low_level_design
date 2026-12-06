import { Notes } from "../enums/Notes";
import { VendingMachine } from "../model/VendingMachine";
import { CashDispenser } from "./CashDispenser";

export class NoteFiftyDispenser implements CashDispenser {
    private static readonly DENOMINATION = 50;
    private nextDispenser?: CashDispenser;

    setNextDispenser(next: CashDispenser): void {
        this.nextDispenser = next;
    }
    canDispense(vendingMachine: VendingMachine, returnCashAmount: number): boolean {
        let availableNotes = vendingMachine.getMoneyInventory().getCount(NoteFiftyDispenser.DENOMINATION) ?? 0;
        let notesToUse = Math.min(Math.floor(returnCashAmount / NoteFiftyDispenser.DENOMINATION), availableNotes);

        const remainder = returnCashAmount - notesToUse * NoteFiftyDispenser.DENOMINATION;
        return ((remainder === 0) || (this.nextDispenser ? this.nextDispenser.canDispense(vendingMachine, remainder): false));
    }
    dispense(vendingMachine: VendingMachine, returnCashAmount: number): void {
        if (!this.canDispense(vendingMachine, returnCashAmount)) {
            throw new Error(`Cannot dispense exact amount ₹${returnCashAmount} with available cash.`);
        }

        let availableNotes = vendingMachine.getMoneyInventory().getCount(NoteFiftyDispenser.DENOMINATION) ?? 0;
        let notesToUse = Math.min(Math.floor(returnCashAmount / NoteFiftyDispenser.DENOMINATION), availableNotes);

        const remainder = returnCashAmount - notesToUse * NoteFiftyDispenser.DENOMINATION;

        if (notesToUse > 0) {
            vendingMachine.deductAvailableCash(Notes.FIFTY, notesToUse);
            console.log(`Dispense ${notesToUse} x ₹${NoteFiftyDispenser.DENOMINATION} notes`);
        }

        if (remainder > 0 && this.nextDispenser) {
            this.nextDispenser.dispense(vendingMachine, remainder);
        }
    }
}