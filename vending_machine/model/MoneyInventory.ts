import { Coins } from "../enums/Coins";
import { Notes } from "../enums/Notes";

export class MoneyInventory {
    private cashQuantityMap: Map<Coins | Notes, number> = new Map();

    constructor() {
        const coinValues = Object.values(Coins).filter((v): v is Coins => typeof v === "number");
        const noteValues = Object.values(Notes).filter((v): v is Notes => typeof v === "number");

        for (const coin of coinValues) {
            this.cashQuantityMap.set(coin, 0);
        }
        for (const note of noteValues) {
            this.cashQuantityMap.set(note, 0);
        }
    }

    public getCount(denom: Coins | Notes): number {
        if (!this.cashQuantityMap.has(denom)) {
            throw new Error(`Invalid denomination: ${denom}`);
        }
        return this.cashQuantityMap.get(denom) ?? 0;
    }

    public addCount(denom: Coins | Notes, count: number): void {
        if (!this.cashQuantityMap.has(denom)) {
            throw new Error(`Invalid denomination: ${denom}`);
        }
        if (count < 0) {
            throw new Error(`Count cannot be negative: ${count}`);
        }
        this.cashQuantityMap.set(denom, (this.cashQuantityMap.get(denom) ?? 0) + count);
    }

    public deductCount(denom: Coins | Notes, count: number): void {
        if (!this.cashQuantityMap.has(denom)) {
            throw new Error(`Invalid denomination: ${denom}`);
        }
        if (count < 0) {
            throw new Error(`Count cannot be negative: ${count}`);
        }
        const currCount = this.cashQuantityMap.get(denom) ?? 0;
        if (currCount >= count) {
            this.cashQuantityMap.set(denom, currCount - count);
        } else {
            throw new Error(`Not enough cash for denomination: ${denom}`);
        }
    }

    public getTotalCash(): number {
        let totalCash = 0;

        this.cashQuantityMap.forEach((count, denom) => {
            totalCash += count * Number(denom);
        });

        return totalCash;
    }
}