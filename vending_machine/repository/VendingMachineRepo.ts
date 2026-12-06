export interface VendingMachineRepo {
    save(inventoryId: string): void;
    getMachineById(): string;
}