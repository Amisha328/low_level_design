import { ATMStatus } from "../enums/ATMStatus";
import { Card } from "../models/Card";

export interface ATMState {
    insertCard(card: Card): void,
    enterPin(pin: string): void,
    selectOptions(option: string): void,
    dispenseCash(amount: number): void,
    checkBalance(): void,
    ejectCard(): void
    getStatus(): ATMStatus
}