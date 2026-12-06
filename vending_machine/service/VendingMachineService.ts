import { VendingMachineStateFactory } from './../factory/VendingMachineStateFactory';
import { Coins } from "../enums/Coins";
import { Notes } from "../enums/Notes";
import { VendingMachine } from "../model/VendingMachine";
import { InMemoryRepo } from "../repository/InMemoryRepo";
import { VendingMachineState } from "../state/VendingMachineState";
import { Product } from '../model/Product';

export class VendingMachineService {
    private machine: VendingMachine;
    private currentState: VendingMachineState;

    constructor(
        private currentMachineId: string,
        private machineRepo: InMemoryRepo,
        private selectedProduct: Product | null = null,
        private insertedCoins: Coins[] = [],
        private insertedNotes: Notes[] = [],
        private changeAmount: number = 0,
        private isCashCommittedToInventory: boolean = false
    ) {
        this.machine = machineRepo.getMachineById(currentMachineId);
        this.currentState = VendingMachineStateFactory.getState(this, this.machine.getStatus());
    }

    public restockProducts(productId: string, quantity: number): void {
        const vendingMachine = this.machineRepo.getMachineById(this.currentMachineId);
        vendingMachine.restockProducts(productId, quantity);
    }

    public restockCash(cash: Coins | Notes, quantity: number): void {
        const vendingMachine = this.machineRepo.getMachineById(this.currentMachineId);
        vendingMachine.restockCash(cash, quantity);
    }

    public selectProduct(productId: string): void {
        this.currentState.selectProduct(productId);
    }

    public getSelectedProduct(): Product | null {
        return this.selectedProduct;
    }

    public setSelectedProduct(productId: string): void {
        const vendingMachine = this.machineRepo.getMachineById(this.currentMachineId);
        this.selectedProduct = vendingMachine.getProduct(productId);
    }

    public insertMoney(coins?: Coins[], notes?: Notes[]): void {
        this.insertedCoins = coins ?? [];
        this.insertedNotes = notes ?? [];
        this.currentState.insertMoney(coins, notes);
    }

    public getInsertedCoins(): Coins[] {
        return this.insertedCoins;
    }

    public getInsertedNotes(): Notes[] {
        return this.insertedNotes;
    }

    public processTransaction(): void {
        this.currentState.processTransaction();
    }

    public dispenseProduct(selectedProductId: string): void {
        this.currentState.dispenseProduct(selectedProductId);
    }

    public returnChange(): void {
        this.currentState.returnChange();
    }

    public cancelTransaction(): void {
        this.currentState.cancelTransaction();
    }

    public refundAndResetTransactionSession(): void {
        if (this.isCashCommittedToInventory) {
            const validCoins = new Set(Object.values(Coins).filter((v): v is Coins => typeof v === "number"));
            const validNotes = new Set(Object.values(Notes).filter((v): v is Notes => typeof v === "number"));

            for (const coin of this.insertedCoins) {
                if (validCoins.has(coin)) {
                    this.machine.deductAvailableCash(coin, 1);
                }
            }

            for (const note of this.insertedNotes) {
                if (validNotes.has(note)) {
                    this.machine.deductAvailableCash(note, 1);
                }
            }
        }

        this.reset();
    }


    public reset(): void {
        this.selectedProduct = null;
        this.insertedCoins = [];
        this.insertedNotes = [];
        this.changeAmount = 0;
        this.isCashCommittedToInventory = false;
    }

    public getVendingMachine(): VendingMachine {
        return this.machine;
    }

    public setState(state: VendingMachineState): void {
        this.currentState = state;
        this.machine.setStatus(state.getStatus());
    }

    public getCurrentState(): VendingMachineState {
        return this.currentState;
    }

    public setChangeAmount(amount: number): void {
        this.changeAmount = amount;
    }

    public getChangeAmount(): number {
        return this.changeAmount;
    }

    public setIsCashCommittedToInventory(flag: boolean): void {
        this.isCashCommittedToInventory = false;
    }

    public getIsCashCommittedToInventory(): boolean {
        return this.isCashCommittedToInventory;
    }
}