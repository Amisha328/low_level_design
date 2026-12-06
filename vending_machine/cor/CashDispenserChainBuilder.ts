import { CashDispenser } from "./CashDispenser";
import { CoinFiveDispenser } from "./CoinFiveDispenser";
import { CoinOneDispenser } from "./CoinOneDispenser";
import { CoinTenDispenser } from "./CoinTenDispenser";
import { CoinTwoDispenser } from "./CoinTwoDispenser";
import { NoteFiftyDispenser } from "./NoteFiftyDispenser";
import { NoteHundredDispenser } from "./NoteHundredDispenser";
import { NoteTwentyDispenser } from "./NoteTwentyDispenser";

export class CashDispenserChainBuilder {
    public static buildChain(): CashDispenser{
        const nd1: CashDispenser = new NoteHundredDispenser();
        const nd2: CashDispenser = new NoteFiftyDispenser();
        const nd3: CashDispenser = new NoteTwentyDispenser();

        const cd1: CashDispenser = new CoinTenDispenser();
        const cd2: CashDispenser = new CoinFiveDispenser();
        const cd3: CashDispenser = new CoinTwoDispenser();
        const cd4: CashDispenser = new CoinOneDispenser();

        nd1.setNextDispenser(nd2);
        nd2.setNextDispenser(nd3);
        nd3.setNextDispenser(cd1);
        cd1.setNextDispenser(cd2);
        cd2.setNextDispenser(cd3);
        cd3.setNextDispenser(cd4);

        return nd1;
    }
}