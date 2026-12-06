import { MachineStatus } from './../enums/MachineStatus';
import { VendingMachineState } from "./VendingMachineState";
import { Coins } from "../enums/Coins";
import { Notes } from "../enums/Notes";
import { VendingMachineService } from '../service/VendingMachineService';
import { ReturnChangeState } from './ReturnChangeState';
import { IdleState } from './IdleState';

export class DispenseProductState implements VendingMachineState {
    constructor(private machine: VendingMachineService) {}
    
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
        const selectedProduct = this.machine.getSelectedProduct();
        if (!selectedProduct) {
            throw new Error("No product is selected");
        }
        if (selectedProductId && selectedProduct.getProductId() !== selectedProductId) {
            throw new Error(`Selected product mismatch: expected ${selectedProduct.getProductId()}, got ${selectedProductId}`);
        }

        const productInventory = this.machine.getVendingMachine().getProductInventory();
        const currentQty = productInventory.getProductQuanity(selectedProduct.getProductId());
        if (currentQty <= 0) {
            throw new Error(`Product ${selectedProduct.getProductName()} is out of stock`);
        }

        console.log(`Dispensing The Product: ${selectedProduct.getProductName()} (${selectedProduct.getProductId()})`);
        productInventory.updateQuantity(selectedProduct.getProductId(), -1);

        this.machine.reset();
        this.machine.setState(new IdleState(this.machine));
    }
    public returnChange(): void  {
        console.log("Please wait we are processing the transaction!"); 
    }
    public cancelTransaction(): void {
        console.log("Please wait we are processing the transaction! We can't initiate cancel now!"); 
    }
    public getStatus(): MachineStatus {
        return MachineStatus.DISPENSE_PRODUCT;
    }    
} 