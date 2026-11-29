import { ATMStatus } from "../enums/ATMStatus";
import { Card } from "../models/Card";
import { ATMMachine } from "../service/ATMMachine";
import { ATMState } from "./ATMState";
import { InsertCardState } from "./InsertCardState";

export class IdleState implements ATMState{
    constructor(private atmMachine: ATMMachine) {};

    public insertCard(card: Card): void {
        this.atmMachine.setCard(card);
        console.log("Card Inserted.");
        this.atmMachine.setState(new InsertCardState(this.atmMachine));
    }
    public enterPin(pin: string): void {
        console.log("Card Not Inserted.");
    }
    public selectOptions(option: string): void {
        console.log("Card Not Inserted.");
    }
    public dispenseCash(amount: number): void {
        console.log("Card Not Inserted.");
    }
    public checkBalance(): void {
        console.log("Card Not Inserted.");
    }
    public ejectCard(): void {
        console.log("Card Not Inserted.");
    }
    public getStatus(): ATMStatus {
        return ATMStatus.IDLE;
    }
}