import { Notes } from "../enums/Notes";
import { VendingMachine } from "../model/VendingMachine";
import { CashDispenser } from "./CashDispenser";

export class NoteHundredDispenser implements CashDispenser {
    private static readonly DENOMINATION = 100;
    private nextDispenser?: CashDispenser;

    setNextDispenser(next: CashDispenser): void {
        this.nextDispenser = next;
    }
    canDispense(vendingMachine: VendingMachine, returnCashAmount: number): boolean {
        let availableNotes = vendingMachine.getMoneyInventory().getCount(NoteHundredDispenser.DENOMINATION) ?? 0;
        let notesToUse = Math.min(Math.floor(returnCashAmount / NoteHundredDispenser.DENOMINATION), availableNotes);

        const remainder = returnCashAmount - notesToUse * NoteHundredDispenser.DENOMINATION;
        return ((remainder === 0) || (this.nextDispenser ? this.nextDispenser.canDispense(vendingMachine, remainder): false));
    }

    dispense(vendingMachine: VendingMachine, returnCashAmount: number): void {
        if (!this.canDispense(vendingMachine, returnCashAmount)) {
            throw new Error(`Cannot dispense exact amount ₹${returnCashAmount} with available cash.`);
        }

        let availableNotes = vendingMachine.getMoneyInventory().getCount(NoteHundredDispenser.DENOMINATION) ?? 0;
        let notesToUse = Math.min(Math.floor(returnCashAmount / NoteHundredDispenser.DENOMINATION), availableNotes);

        const remainder = returnCashAmount - notesToUse * NoteHundredDispenser.DENOMINATION;

        if (notesToUse > 0) {
            vendingMachine.deductAvailableCash(Notes.HUNDRED, notesToUse);
            console.log(`Dispense ${notesToUse} x ₹${NoteHundredDispenser.DENOMINATION} notes`);
        }

        if (remainder > 0 && this.nextDispenser) {
            this.nextDispenser.dispense(vendingMachine, remainder);
        }
    }
}