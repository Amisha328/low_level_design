import { Coins } from "../enums/Coins";
import { Notes } from "../enums/Notes";
import { VendingMachineState } from "./VendingMachineState";
import { MachineStatus } from './../enums/MachineStatus';
import { VendingMachineService } from "../service/VendingMachineService";
import { ProcessRequest } from './ProcessRequestState';
import { IdleState } from "./IdleState";

export class InsertMoneyState implements VendingMachineState{
    constructor(private machine: VendingMachineService) {}
    
    public selectProduct(productId: string): void {
        console.log("Product is already selected!"); 
    }
    public insertMoney(coins?: Coins[], notes?: Notes[]): void {
       console.log(`Money is inserted - Coins: ${coins} Notes: ${notes}, we are processing the transaction`);
       this.machine.setState(new ProcessRequest(this.machine));
    }
    public processTransaction(): void {
        console.log("Cash is inserted, processing the transaction"); 
    }
    public dispenseProduct(selectedProductId: string): void {
        console.log("Cash is inserted, processing the transaction"); 
    }
    public returnChange(): void {
        console.log("Cash is inserted, processing the transaction"); 
    }

    public cancelTransaction(): void {
        console.log("Transaction is Canceled!"); 
        this.machine.refundAndResetTransactionSession();
        this.machine.setState(new IdleState(this.machine));
    }
    public getStatus(): MachineStatus {
        return MachineStatus.INSERT_MONEY;
    }       
}