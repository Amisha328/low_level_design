import { Coins } from "../enums/Coins"
import { MachineStatus } from "../enums/MachineStatus"
import { Notes } from "../enums/Notes"

export interface VendingMachineState {
    selectProduct(productId: string): void
    insertMoney(coins?: Coins[], notes?: Notes[]): void
    processTransaction(): void
    dispenseProduct(selectedProductId: string): void
    returnChange(): void
    cancelTransaction(): void
    getStatus(): MachineStatus
}