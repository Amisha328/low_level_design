import { Account } from "./Account";

export class Card {
    constructor(
        private cardNumber: string,
        private pin: string,
        private account: Account
    ){}

    public getCardNumber(): string{
        return this.cardNumber;
    }

    public getAccount(): Account{
        return this.account;
    }

    public getPin(): string {
        return this.pin;
    }
}