export class Account {
    constructor(
        private accountNumber: string,
        private accountHolderName: string,
        private accountBalance: number
    ){}

    public getAccountNumber() {
        return this.accountNumber;
    }

    public getAccountHolderName(){
        return this.accountHolderName;
    }

    public getAccountBalance() {
        return this.accountBalance;
    }

    public setAccountBalance(balance: number) {
        return this.accountBalance = balance;
    }
}