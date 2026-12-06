import { VendingMachine } from './../model/VendingMachine';
import { Coins } from "../enums/Coins";
import { MachineStatus } from "../enums/MachineStatus";
import { Notes } from "../enums/Notes";
import { VendingMachineService } from "../service/VendingMachineService";
import { VendingMachineState } from "./VendingMachineState";
import { ProcessRequest } from './ProcessRequestState';
import { IdleState } from './IdleState';
import { InsertMoneyState } from './InsertMoneyState';

export class SelectProductState implements VendingMachineState{
    constructor(private machine: VendingMachineService) {}
    
    public selectProduct(productId: string): void {
        console.log("Product is already selected!"); 
    }
    public insertMoney(coins?: Coins[], notes?: Notes[]): void {
        console.log(`Money is inserted - Coins: ${coins ?? []} Notes: ${notes ?? []}`);
        const nextState = new InsertMoneyState(this.machine);
        this.machine.setState(nextState);
        nextState.insertMoney(coins, notes);
    }

    public processTransaction(): void {
        console.log("Product is already selected, please insert cash!"); 
    }
    public dispenseProduct(selectedProductId: string): void {
        console.log("Product is already selected, please insert cash!"); 
    }
    public returnChange(): void {
        console.log("Product is already selected, please insert cash!"); 
    }
    public cancelTransaction(): void {
        console.log("Transaction is Canceled!"); 
        this.machine.reset();
        this.machine.setState(new IdleState(this.machine));
    }
    public getStatus(): MachineStatus {
        return MachineStatus.SELECT_PRODUCT;
    }       
}