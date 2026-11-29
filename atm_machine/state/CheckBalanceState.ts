import { ATMStatus } from "../enums/ATMStatus";
import { Card } from "../models/Card";
import { ATMMachine } from "../service/ATMMachine";
import { ATMState } from "./ATMState";
import { AuthenticatedState } from "./AuthenticatedState";
import { IdleState } from "./IdleState";

export class CheckBalanceState implements ATMState{
    constructor(private atmMachine: ATMMachine) {};
    
        public insertCard(card: Card): void {
            console.log("Card Already Inserted. You are Authneticated");
        }
        public enterPin(pin: string): void {
            console.log("You Are Already Authneticated");
        }
        public selectOptions(option: string): void {
            console.log("You Have Already Made The Selection!");
        }
        public dispenseCash(amount: number): void {
            console.log("You Have Not Selecetd this Operation");
        }
        public checkBalance(): void {
            const card = this.atmMachine.getCard();
            if(!card) {
                console.log("No card present.");
                this.atmMachine.setState(new IdleState(this.atmMachine));
                return;
            }
            let balance = card.getAccount().getAccountBalance();
            console.log(`Your Current Account Balance Is: ₹${balance}`);
            this.atmMachine.setState(new AuthenticatedState(this.atmMachine));
        }

        public ejectCard(): void {
            console.log(`Card Is Ejected`);
            this.atmMachine.setState(new IdleState(this.atmMachine));
        }
        public getStatus(): ATMStatus {
            return ATMStatus.CHECK_BALANCE;
        }
}