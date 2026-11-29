import { CashDispenser } from "../cor/CashDispenser";
import { CashDispenserChainBuilder } from "../cor/CashDispenserChainBuilder";
import { ATMStatus } from "../enums/ATMStatus";
import { Card } from "../models/Card";
import { ATMMachine } from "../service/ATMMachine";
import { ATMState } from "./ATMState";
import { IdleState } from "./IdleState";

export class DispenseCashState implements ATMState{

        constructor(private atmMachine: ATMMachine) {};

        private chain: CashDispenser = CashDispenserChainBuilder.getChain();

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
            const card = this.atmMachine.getCard();
            if (!card) {
                console.log("No card present.");
                this.atmMachine.setState(new IdleState(this.atmMachine));
                return;
            }

            const atm = this.atmMachine.getATM();
            const availableCash = atm.getCashAvailable();
            if (availableCash === 0) {
                atm.updateStatus(ATMStatus.OUT_OF_SERVICE);
                console.log(`ATM Is Currently ${ATMStatus.OUT_OF_SERVICE}`);
                this.ejectCard();
                return;
            }

            const availableBalance = card.getAccount().getAccountBalance();

            if (amount <= 0 || amount > availableCash) {
                console.log(`ATM has insufficient cash. Cannot dispense ₹${amount}`);
                this.ejectCard();
                return;
            }

            if (amount > availableBalance) {
                console.log("Insufficient Account Balance!");
                this.ejectCard();
                return;
            }

            if (!this.chain.canDispense(atm, amount)) {
                console.log("Cannot Dispense Requested Amount With Available Denominations.");
                this.ejectCard();
                return;
            }

            try {
                card.getAccount().setAccountBalance(availableBalance - amount);
                this.chain.dispense(atm, amount);
                console.log(`Cash Dispensed: ₹${amount}`);
                this.ejectCard();
            } catch {
                console.log("Something Went Wrong! ROLL BACK Initiated");
                card.getAccount().setAccountBalance(availableBalance);
                this.ejectCard();
            }
        }
        public checkBalance(): void {
            console.log("You Have Not Selectd this Operation");
        }
        public ejectCard(): void {
            console.log(`Card Is Ejected`);
            this.atmMachine.setState(new IdleState(this.atmMachine));
        }
        public getStatus(): ATMStatus {
            return ATMStatus.DISPENSE_CASH;
        }
}