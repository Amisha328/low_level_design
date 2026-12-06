import { Coins } from "../enums/Coins";
import { MachineStatus } from "../enums/MachineStatus";
import { Notes } from "../enums/Notes";
import { MoneyInventory } from "./MoneyInventory";
import { Product } from "./Product";
import { ProductInventory } from "./ProductInventory";

export class VendingMachine {
    constructor(
        private machineId: string,
        private currentStatus: MachineStatus,
        private productInventory: ProductInventory,
        private moneyInventory: MoneyInventory
    ){}

    public getMachineId(): string {
        return this.machineId;
    }

    public getStatus(): MachineStatus {
        return this.currentStatus;
    }
    
    public setStatus(status: MachineStatus): void {
        this.currentStatus = status;
    }

    public getProduct(productId: string): Product {
        return this.productInventory.getProduct(productId);
    }

    public restockProducts(productId: string, quantity: number): void {
        this.productInventory.updateQuantity(productId, quantity);
    }

    public restockCash(cash: Coins | Notes, quantity: number): void {
        this.moneyInventory.addCount(cash, quantity);
    }

    public deductAvailableCash(cash: Coins | Notes, quantity: number): void {
        this.moneyInventory.deductCount(cash, quantity);
    }

    public getMoneyInventory(): MoneyInventory {
        return this.moneyInventory;
    }

    public getProductInventory(): ProductInventory {
        return this.productInventory;
    }
}