import { CashDispenser } from './CashDispenser';
import { FiveHundredCashDispenser } from './FiveHundredCashDispenser';
import { OneHundredCashDispenser } from './OneHundredCashDispenser';
import { TwoHundredCashDispenser } from './TwoHundredCashDispenser';
import { TwoThousandCashDispenser } from './TwoThousandCashDispenser';
export class CashDispenserChainBuilder {
    /*
        In TypeScript, top-level statements like d1.setNextDispenser(...) must sit inside a constructor or a build() method, 
        not directly in the class body—and link the actual instances d2, d3, d4 rather than creating new ones
    */
    public static getChain(){
        const d1: CashDispenser = new TwoThousandCashDispenser();
        const d2: CashDispenser = new FiveHundredCashDispenser();
        const d3: CashDispenser = new TwoHundredCashDispenser();
        const d4: CashDispenser = new OneHundredCashDispenser();

        d1.setNextDispenser(d2);
        d2.setNextDispenser(d3);
        d3.setNextDispenser(d4);

        return d1;
    }
}