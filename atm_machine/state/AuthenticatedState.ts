import { ATMStatus } from "../enums/ATMStatus";
import { Card } from "../models/Card";
import { ATMMachine } from "../service/ATMMachine";
import { ATMState } from "./ATMState";
import { CheckBalanceState } from "./CheckBalanceState";
import { DispenseCashState } from "./DispenseCashState";
import { IdleState } from "./IdleState";

export class AuthenticatedState implements ATMState {
    constructor(private atmMachine: ATMMachine) {};

    public insertCard(card: Card): void {
        console.log("Card Already Inserted. You are Authneticated");
    }
    public enterPin(pin: string): void {
        console.log("You Are Already Authneticated");
    }
    public selectOptions(option: string): void {
        console.log(`
            1. Check Balance
            2. Withdraw Cash
        `)

        console.log(`Selected option ${option}`);
        switch(option){
            case "1":
                this.atmMachine.setState(new CheckBalanceState(this.atmMachine));
                break;
            case "2":
                this.atmMachine.setState(new DispenseCashState(this.atmMachine));
                break;
            default:
                throw new Error(`Invalid Option Selected!`);
        }
    }
    public dispenseCash(amount: number): void {
        console.log("Please Select Option");
    }
    public checkBalance(): void {
        console.log("Please Select Option");
    }
    public ejectCard(): void {
        console.log(`Card Is Ejected`);
        this.atmMachine.setState(new IdleState(this.atmMachine));
    }
    public getStatus(): ATMStatus {
        return ATMStatus.AUTHENTICATED;
    }

}