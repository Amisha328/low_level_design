import { CashDispenser } from "../cor/CashDispenser";
import { CashDispenserChainBuilder } from "../cor/CashDispenserChainBuilder";
import { Coins } from "../enums/Coins";
import { MachineStatus } from "../enums/MachineStatus";
import { Notes } from "../enums/Notes";
import { VendingMachineService } from "../service/VendingMachineService";
import { DispenseProductState } from "./DispenseProductState";
import { IdleState } from "./IdleState";
import { VendingMachineState } from "./VendingMachineState";

export class ReturnChangeState implements VendingMachineState{
    constructor(private machine: VendingMachineService) {}

    private chain: CashDispenser = CashDispenserChainBuilder.buildChain();
    
    public selectProduct(productId: string): void {
        console.log("Please wait we are processing the transaction!"); 
    }
    public insertMoney(coins?: Coins[], notes?: Notes[]): void {
       console.log("Please wait we are processing the transaction!"); 
    }
    public processTransaction(): void {
        console.log("Please wait we are processing the transaction!"); 
    }
    public dispenseProduct(selectedProductId: string): void {
        console.log("Please wait we are processing the transaction!"); 
    }

    public returnChange(): void {
        let changeAmount = this.machine.getChangeAmount();
        if(changeAmount !== 0){

            let vendingMachine = this.machine.getVendingMachine();
            let availableCash = vendingMachine.getMoneyInventory().getTotalCash();
            
            if(availableCash === 0){
                vendingMachine.setStatus(MachineStatus.OUT_OF_SERVICE);
                console.log(`Vending Machine Is Currently ${MachineStatus.OUT_OF_SERVICE}`);
                this.cancelTransaction();
                return;
            }


            if (changeAmount <= 0 || changeAmount > availableCash) {
                console.log(`Vending Machine has insufficient cash. Cannot dispense ₹${changeAmount}`);
                this.cancelTransaction();
                return;
            }

            if (!this.chain.canDispense(vendingMachine, changeAmount)) {
                console.log("Cannot Dispense Requested Amount With Available Denominations.");
                this.cancelTransaction();
                return;
            }

            try {
                this.chain.dispense(vendingMachine, changeAmount);
                console.log(`Cash Dispensed: ₹${changeAmount}`);
            } catch {
                console.log("Something Went Wrong! ROLL BACK Initiated");
                this.cancelTransaction();
                return;
            }

        }
        this.machine.setState(new DispenseProductState(this.machine));
    }
    public cancelTransaction(): void {
        console.log("Transaction is Canceled!");
        this.machine.refundAndResetTransactionSession();
        this.machine.setState(new IdleState(this.machine));
    }
    public getStatus(): MachineStatus {
        return MachineStatus.RETURN_CHANGE;
    }    
}