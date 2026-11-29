import { ATM } from "../models/ATM";
import { CashDispenser } from "./CashDispenser";

export class OneHundredCashDispenser implements CashDispenser{
    private static readonly DENOMINATION = 100;
    private nextDispenser?: CashDispenser;

    public setNextDispenser(next: CashDispenser): void {
        this.nextDispenser = next;
    }
    public canDispense(atm: ATM, amount: number): boolean {
        const availableNotes = atm.getNumberOfTwoThousandNotes();
        const notesToUse = Math.min(
            Math.floor(amount / OneHundredCashDispenser.DENOMINATION),
            availableNotes
        );
        const remainder = amount - notesToUse * OneHundredCashDispenser.DENOMINATION;
        return ((remainder === 0) || (this.nextDispenser ? this.nextDispenser.canDispense(atm, remainder): false));
    }
    public dispense(atm: ATM, amount: number): void {
        if (!this.canDispense(atm, amount)) {
            throw new Error(`Cannot dispense exact amount ₹${amount} with available notes.`);
        }

        const availableNotes = atm.getNumberOfTwoThousandNotes();
        const notesToUse = Math.min(
            Math.floor(amount / OneHundredCashDispenser.DENOMINATION),
            availableNotes
        );
        const remainder = amount - notesToUse * OneHundredCashDispenser.DENOMINATION;

        if (notesToUse > 0) {
            atm.setNumberOfOneHundredNotes(availableNotes - notesToUse);
            console.log(`Dispense ${notesToUse} x ₹${OneHundredCashDispenser.DENOMINATION} notes`);
        }

        if (remainder > 0 && this.nextDispenser) {
            this.nextDispenser.dispense(atm, remainder);
        }
    }
}