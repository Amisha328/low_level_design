import { Coins } from "../enums/Coins";
import { MachineStatus } from "../enums/MachineStatus";
import { Notes } from "../enums/Notes";
import { ProductInventory } from "../model/ProductInventory";
import { VendingMachineService } from "../service/VendingMachineService";
import { IdleState } from "./IdleState";
import { ReturnChangeState } from "./ReturnChangeState";
import { VendingMachineState } from "./VendingMachineState";

export class ProcessRequest implements VendingMachineState {
    constructor(private machine: VendingMachineService) {}

    public selectProduct(productId: string): void {
        console.log("Please wait we are processing the transaction!"); 
    }
    public insertMoney(coins?: Coins[], notes?: Notes[]): void {
        console.log("Please wait we are processing the transaction!"); 
    }
    public processTransaction(): void {
        const validCoinDenominations = new Set(
            Object.values(Coins).filter((v): v is Coins => typeof v === "number")
        );
        const validNoteDenominations = new Set(
            Object.values(Notes).filter((v): v is Notes => typeof v === "number")
        );

        const currentInsertedCoins = this.machine.getInsertedCoins();
        const currentInsertedNotes = this.machine.getInsertedNotes();

        const areCoinsValid = currentInsertedCoins.every((c) => validCoinDenominations.has(c));
        const areNotesValid = currentInsertedNotes.every((n) => validNoteDenominations.has(n));

        if (!areCoinsValid || !areNotesValid) {
            throw new Error("Cash entered is of unsupported denomination");
        }

        const coinsTotal = currentInsertedCoins.reduce((sum, coin) => sum + coin, 0);
        const notesTotal = currentInsertedNotes.reduce((sum, note) => sum + note, 0);
        const totalAmount = coinsTotal + notesTotal;

        const selectedProduct = this.machine.getSelectedProduct();
        if (!selectedProduct) {
            throw new Error("No Product Is Selected!");
        }

        const selectedProductPrice = selectedProduct.getProductPrice() ?? 0;
        const productInventory: ProductInventory = this.machine.getVendingMachine().getProductInventory();

        if (productInventory.getProductQuanity(selectedProduct.getProductId()) === 0) {
            throw new Error(`Product ${selectedProduct.getProductName()} is currently OUT OF STOCK`);
        }

        if (selectedProductPrice > totalAmount) {
            throw new Error("Inserted cash is insufficient!");
        }

        const changeAmount = totalAmount - selectedProductPrice;
        this.machine.setChangeAmount(changeAmount);

        currentInsertedCoins.forEach((c) => {
            this.machine.restockCash(c, 1);
        });

        currentInsertedNotes.forEach((n) => {
            this.machine.restockCash(n, 1);
        });

        this.machine.setIsCashCommittedToInventory(true);
        this.machine.setState(new ReturnChangeState(this.machine));
    }

    public dispenseProduct(selectedProductId: string): void {
        console.log("Please wait we are processing the transaction!"); 
    }
    public returnChange(): void {
        console.log("Please wait we are processing the transaction!"); 
    }
    public cancelTransaction(): void {
        console.log("Transaction is Canceled!");
        this.machine.refundAndResetTransactionSession();
        this.machine.setState(new IdleState(this.machine));
    }
    public getStatus(): MachineStatus {
        return MachineStatus.PROCESSING;
    }   
}