import { ATMStatus } from "../enums/ATMStatus";
import { ATM } from "../models/ATM";

export interface ATMRepository {
    save(amt: ATM): void
    getATMById(atmId: string): ATM
    updateATMStatus(atmId: string, newStatus: ATMStatus): void
}