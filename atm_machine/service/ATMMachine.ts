import { ATMStateFactory } from './../factory/ATMStateFactory';
import { ATMStatus } from "../enums/ATMStatus";
import { ATM } from "../models/ATM";
import { Card } from "../models/Card";
import { InMemoryATMRepo } from "../repository/InMemoryATMRepo";
import { ATMState } from "../state/ATMState";
import { ATMRepository } from '../repository/ATMRepository';
import { SimpleLock } from './SimpleLock';

export class ATMMachine {
    private atm: ATM;
    private currentState: ATMState;
    constructor(
        private atmId: string,
        private currentCard: Card | null = null,
        private atmRepo: ATMRepository = new InMemoryATMRepo()
    ){
        this.atm = this.atmRepo.getATMById(atmId);
        this.currentState = ATMStateFactory.getState(this.atm.getCurrentAtmStatus(), this);
    }

    private lock = new SimpleLock();
    private pinAttemptsRemaining: number = 3;

    public getPinAttemptsRemaining(): number {
        return this.pinAttemptsRemaining;
    }

    public setPinAttemptsRemaining(attempts: number): void {
        this.pinAttemptsRemaining = attempts;
    }

    public resetPinAttempts(): void {
        this.pinAttemptsRemaining = 3;
    }

    public insertCard(card: Card): void {
        this.currentState.insertCard(card);
    }

    public enterPin(pin: string): void {
        this.currentState.enterPin(pin);
    }
    public selectOptions(option: string): void {
        this.currentState.selectOptions(option);
    }
    public dispenseCash(amount: number): void {
        const atmKey = `atm:${this.atm.getATMId()}`
        const accKey = `acc:${this.currentCard?.getAccount().getAccountNumber()}`;
        
        if(!this.lock.acquire(accKey)){
            throw new Error("Account is currently processing another transaction.");
        }

        if(!this.lock.acquire(atmKey)){
            this.lock.release(accKey);
            throw new Error("ATM is currently busy.");
        }

        try {
            this.currentState.dispenseCash(amount);
        } finally {
            this.lock.release(accKey);
            this.lock.release(atmKey);
        }

    }
    public checkBalance(): void {
        this.currentState.checkBalance();
    }
    public ejectCard(): void {
        this.currentState.ejectCard();
    }
    public setState(state: ATMState): void {
        this.currentState = state;
    }

    public setCard(card: Card | null){
        this.currentCard = card;
    }

    public getCard(): Card | null {
        return this.currentCard;
    }

    public getATM(): ATM {
        return this.atm;
    }
}