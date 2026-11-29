import { ATMStatus } from "../enums/ATMStatus";
import { Card } from "../models/Card";
import { ATMMachine } from "../service/ATMMachine";
import { ATMState } from "./ATMState";
import { AuthenticatedState } from "./AuthenticatedState";
import { IdleState } from "./IdleState";

export class InsertCardState implements ATMState{

    constructor(private atmMachine: ATMMachine) {};

    public insertCard(card: Card): void {
        console.log("Card Already Inserted");
    }
    public enterPin(pin: string): void {
        const card = this.atmMachine.getCard();
        if (!card) {
            console.log("No card present.");
            this.atmMachine.setState(new IdleState(this.atmMachine));
            return;
        }

        if (card.getPin() === pin) {
            this.atmMachine.resetPinAttempts();
            console.log("PIN verified. Authenticated.");
            this.atmMachine.setState(new AuthenticatedState(this.atmMachine));
            return;
        }

        const remaining = this.atmMachine.getPinAttemptsRemaining() - 1;
        this.atmMachine.setPinAttemptsRemaining(remaining);

        if (remaining > 0) {
            console.log(`Incorrect PIN. Attempts remaining: ${remaining}`);
        } else {
            console.log("Maximum PIN attempts exceeded. Ejecting card.");
            this.atmMachine.resetPinAttempts();
            this.ejectCard();
        }
    }
    public selectOptions(option: string): void {
        console.log("Please enter the pin to proceed");
    }
    public dispenseCash(amount: number): void {
        console.log("Please enter the pin to proceed");
    }
    public checkBalance(): void {
        console.log("Please enter the pin to proceed");
    }
    public ejectCard(): void {
        console.log(`Card Is Ejected`);
        this.atmMachine.setState(new IdleState(this.atmMachine));
    }
    public getStatus(): ATMStatus {
        return ATMStatus.CARD_INSERTED;
    }

}