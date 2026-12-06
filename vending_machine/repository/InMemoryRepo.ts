import { VendingMachine } from "../model/VendingMachine";

export class InMemoryRepo {
    private repo: Map<string, VendingMachine> = new Map();

    public save(machine: VendingMachine){
        this.repo.set(machine.getMachineId(), machine);
    }

    public getMachineById(machineId: string): VendingMachine{
        let machine = this.repo.get(machineId);
        if(!machine) throw new Error(`Vending Machine is not found with id: ${machineId}`);
        return machine;
    }
}