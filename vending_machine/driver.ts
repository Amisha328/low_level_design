import { Coins } from "./enums/Coins";
import { MachineStatus } from "./enums/MachineStatus";
import { Notes } from "./enums/Notes";
import { MoneyInventory } from "./model/MoneyInventory";
import { Product } from "./model/Product";
import { ProductInventory } from "./model/ProductInventory";
import { VendingMachine } from "./model/VendingMachine";
import { InMemoryRepo } from "./repository/InMemoryRepo";
import { VendingMachineService } from "./service/VendingMachineService";

class Driver {
    private static section(title: string): void {
        console.log(`\n==================== ${title} ====================`);
    }

    private static createSeedData(): {
        vmRepo: InMemoryRepo;
        vm1: VendingMachine;
        p1: Product;
        p2: Product;
        p3: Product;
    } {
        const productInventory1 = new ProductInventory("PI1");
        const p1 = new Product("P1", "Lays Masala", 2, 20);
        const p2 = new Product("P2", "Appy Fizzz", 1, 40);
        const p3 = new Product("P3", "Coke", 2, 60);

        productInventory1.addProduct(p1);
        productInventory1.addProduct(p2);
        productInventory1.addProduct(p3);

        const moneyInventory = new MoneyInventory();
        moneyInventory.addCount(Coins.FIVE, 2);
        moneyInventory.addCount(Coins.TEN, 3);
        moneyInventory.addCount(Notes.FIFTY, 2);

        const vm1 = new VendingMachine("VM1", MachineStatus.IDLE, productInventory1, moneyInventory);

        const vmRepo = new InMemoryRepo();
        vmRepo.save(vm1);

        return { vmRepo, vm1, p1, p2, p3 };
    }

    private static runHappyPathWithChange(vmRepo: InMemoryRepo, vm1: VendingMachine, p3: Product): void {
        this.section("1. Happy Path: Coke (₹60) with ₹100 Note -> ₹40 Change");

        const vmService = new VendingMachineService(vm1.getMachineId(), vmRepo);

        vmService.selectProduct(p3.getProductId());
        vmService.insertMoney([], [Notes.HUNDRED]);
        vmService.processTransaction();
        vmService.returnChange();
        vmService.dispenseProduct(p3.getProductId());

        console.log(`Remaining Coke Stock: ${vm1.getProductInventory().getProductQuanity(p3.getProductId())}`);
        console.log(`VM1 Cash Total: ₹${vm1.getMoneyInventory().getTotalCash()}`);
        console.log(`VM1 Status: ${vm1.getStatus()}`);
    }

    private static runCancelFlow(vmRepo: InMemoryRepo, vm1: VendingMachine, p1: Product): void {
        this.section("2. Cancel Transaction After Selecting Product & Inserting Money");

        const vmService = new VendingMachineService(vm1.getMachineId(), vmRepo);

        vmService.selectProduct(p1.getProductId());
        vmService.insertMoney([Coins.TEN, Coins.TEN], []);
        vmService.cancelTransaction();

        console.log(`Remaining Lays Stock: ${vm1.getProductInventory().getProductQuanity(p1.getProductId())}`);
        console.log(`VM1 Cash Total: ₹${vm1.getMoneyInventory().getTotalCash()}`);
        console.log(`VM1 Status: ${vm1.getStatus()}`);
    }

    private static runAdminRestockFlow(vmRepo: InMemoryRepo, vm1: VendingMachine, p2: Product): void {
        this.section("3. Admin Restock: Add Appy Fizzz Stock & ₹50 Notes");

        const vmService = new VendingMachineService(vm1.getMachineId(), vmRepo);

        try {
            vmService.restockProducts(p2.getProductId(), 3);
            console.log(`Updated Appy Fizzz Stock: ${vm1.getProductInventory().getProductQuanity(p2.getProductId())}`);
        } catch (err) {
            console.error("Product restock failed:", (err as Error).message);
        }

        try {
            vmService.restockCash(Notes.FIFTY, 1);
            console.log(`Updated VM1 Cash Total: ₹${vm1.getMoneyInventory().getTotalCash()}`);
        } catch (err) {
            console.error("Cash restock failed:", (err as Error).message);
        }
    }

    private static runUnsupportedDenominationCheck(vmRepo: InMemoryRepo, vm1: VendingMachine, p1: Product): void {
        this.section("4. Edge Case: Unsupported Denomination (₹200 Note)");

        const vmService = new VendingMachineService(vm1.getMachineId(), vmRepo);

        try {
            vmService.selectProduct(p1.getProductId());
            vmService.insertMoney([], [200 as unknown as Notes]);
            vmService.processTransaction();
        } catch (err) {
            console.log(`Expected rejection caught: ${(err as Error).message}`);
            vmService.cancelTransaction();
        }

        console.log(`Remaining Lays Stock: ${vm1.getProductInventory().getProductQuanity(p1.getProductId())}`);
        console.log(`VM1 Cash Total: ₹${vm1.getMoneyInventory().getTotalCash()}`);
        console.log(`VM1 Status: ${vm1.getStatus()}`);
    }

    public static main(): void {
        const { vmRepo, vm1, p1, p2, p3 } = this.createSeedData();

        this.runHappyPathWithChange(vmRepo, vm1, p3);
        this.runCancelFlow(vmRepo, vm1, p1);
        this.runAdminRestockFlow(vmRepo, vm1, p2);
        this.runUnsupportedDenominationCheck(vmRepo, vm1, p1);
    }
}

Driver.main();