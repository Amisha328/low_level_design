import { ATMStatus } from "../enums/ATMStatus";
import { CashInventory } from "./CashInventory";

export class ATM {
    constructor(
        private atmId: string,
        private atmStatus: ATMStatus,
        private cashInventory: CashInventory
    ){}

    public getCashAvailable(): number {
        return (
            2000 * this.cashInventory.getNumberOfTwoThousandNotes() +
            500 * this.cashInventory.getNumberOfFiveHundredNotes() +
            200 * this.cashInventory.getNumberOfTwoHundredNotes() +
            100 * this.cashInventory.getNumberOfOneHundredNotes()
        )
    }

    public updateStatus(newStatus: ATMStatus): void {
        this.atmStatus = newStatus;
    }

    public getCurrentAtmStatus(): ATMStatus {
        return this.atmStatus;
    }

    public getNumberOfTwoThousandNotes(): number{
        return this.cashInventory.getNumberOfTwoThousandNotes();
    }

    public getNumberOfFiveHundredNotes(): number {
        return this.cashInventory.getNumberOfFiveHundredNotes();
    }

     public getNumberOfTwoHundredNotes(): number {
        return this.cashInventory.getNumberOfTwoHundredNotes();
    }

    public getNumberOfOneHundredNotes(): number {
        return this.cashInventory.getNumberOfOneHundredNotes();
    }

    public getATMId(): string {
        return this.atmId;
    }

     public setNumberOfTwoThousandNotes(notes: number): void {
        this.cashInventory.setNumberOfTwoThousandNotes(notes);
    }

    public setNumberOfFiveHundredNotes(notes: number): void {
        this.cashInventory.setNumberOfFiveHundredNotes(notes);
    }

    public setNumberOfTwoHundredNotes(notes: number): void {
        this.cashInventory.setNumberOfTwoHundredNotes(notes);
    }

    public setNumberOfOneHundredNotes(notes: number): void {
        this.cashInventory.setNumberOfOneHundredNotes(notes);
    }
}