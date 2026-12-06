import { Coins } from "../enums/Coins";
import { VendingMachine } from "../model/VendingMachine";
import { CashDispenser } from "./CashDispenser";

export class CoinFiveDispenser implements CashDispenser {
    private static readonly DENOMINATION = 5;
     private nextDispenser?: CashDispenser;
 
     setNextDispenser(next: CashDispenser): void {
         this.nextDispenser = next;
     }
     canDispense(vendingMachine: VendingMachine, returnCashAmount: number): boolean {
         let availableCoins = vendingMachine.getMoneyInventory().getCount(CoinFiveDispenser.DENOMINATION) ?? 0;
         let coinsToUse = Math.min(Math.floor(returnCashAmount / CoinFiveDispenser.DENOMINATION), availableCoins);
 
         const remainder = returnCashAmount - coinsToUse * CoinFiveDispenser.DENOMINATION;
         return ((remainder === 0) || (this.nextDispenser ? this.nextDispenser.canDispense(vendingMachine, remainder): false));
     }
     dispense(vendingMachine: VendingMachine, returnCashAmount: number): void {
         if (!this.canDispense(vendingMachine, returnCashAmount)) {
             throw new Error(`Cannot dispense exact amount ₹${returnCashAmount} with available cash.`);
         }
 
         let availableCoins = vendingMachine.getMoneyInventory().getCount(CoinFiveDispenser.DENOMINATION) ?? 0;
         let coinsToUse = Math.min(Math.floor(returnCashAmount / CoinFiveDispenser.DENOMINATION), availableCoins);
 
         const remainder = returnCashAmount - coinsToUse * CoinFiveDispenser.DENOMINATION;
 
         if (coinsToUse > 0) {
             vendingMachine.deductAvailableCash(Coins.FIVE, coinsToUse);
             console.log(`Dispense ${coinsToUse} x ₹${CoinFiveDispenser.DENOMINATION} coins`);
         }
 
         if (remainder > 0 && this.nextDispenser) {
             this.nextDispenser.dispense(vendingMachine, remainder);
         }
     }
}