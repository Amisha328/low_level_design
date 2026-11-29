import { ATMStatus } from "../enums/ATMStatus";
import { ATM } from "../models/ATM";
import { ATMRepository } from "./ATMRepository";

export class InMemoryATMRepo implements ATMRepository{
    private atmRepo: Map<string, ATM> = new Map();
    save(atm: ATM): void {
        this.atmRepo.set(atm.getATMId(), atm);
    }
    getATMById(atmId: string): ATM {
        let atm = this.atmRepo.get(atmId);
        if(!atm) throw new Error(`ATM with atmId: ${atmId} does not exist!`);
        return atm;
    }
    updateATMStatus(atmId: string, newStatus: ATMStatus): void {
        let atm = this.atmRepo.get(atmId);
        if(!atm) throw new Error(`ATM with atmId: ${atmId} does not exist!`);
        atm.updateStatus(newStatus);
    }
}