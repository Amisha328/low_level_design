import { Coins } from "../enums/Coins";
import { MachineStatus } from "../enums/MachineStatus";
import { Notes } from "../enums/Notes";
import { VendingMachineState } from "./VendingMachineState";
import { VendingMachineService } from '../service/VendingMachineService';
import { SelectProductState } from "./SelectProductState";

export class IdleState implements VendingMachineState {
    constructor(private machine: VendingMachineService) {}

    public selectProduct(productId: string): void {
        console.log("Proceed with selecting the product!")
        this.machine.setSelectedProduct(productId);
        this.machine.setState(new SelectProductState(this.machine));  
    }
    
    public insertMoney(coins?: Coins[], notes?: Notes[]): void {
        console.log("Select Product Before Insering Money!")
    }
    public processTransaction(): void {
        console.log("Select Product Before Proceeding!")
    }
    public  dispenseProduct(selectedProductId: string): void {
        console.log("Select Product Before Proceeding!")
    }
    public returnChange(): void {
        console.log("Select Product Before Proceeding!")
    }
    public cancelTransaction(): void {
        console.log("Select Product Before Proceeding!")
    }
    public getStatus(): MachineStatus {
        return MachineStatus.IDLE;
    }
    
}