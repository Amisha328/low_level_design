export class CashInventory {
    constructor (
        public inventoryId: string,
        private twoThousandNotes: number,
        private fiveHundredNotes: number,
        private twoHundredNotes: number,
        private oneHundredNotes: number
    ){}


    // Getter
    public getNumberOfTwoThousandNotes(): number {
        return this.twoThousandNotes;
    }

    public getNumberOfFiveHundredNotes(): number {
        return this.fiveHundredNotes;
    }

    public getNumberOfTwoHundredNotes(): number {
        return this.twoHundredNotes;
    }

    public getNumberOfOneHundredNotes(): number {
        return this.oneHundredNotes;
    }

    // Setter
    public setNumberOfTwoThousandNotes(notes: number): void {
        this.twoThousandNotes = notes;
    }

    public setNumberOfFiveHundredNotes(notes: number): void {
        this.fiveHundredNotes = notes;
    }

    public setNumberOfTwoHundredNotes(notes: number): void {
        this.twoHundredNotes = notes;
    }

    public setNumberOfOneHundredNotes(notes: number): void {
        this.oneHundredNotes = notes;
    }
}