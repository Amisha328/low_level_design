import { ATMStatus } from "./enums/ATMStatus";
import { Account } from "./models/Account";
import { ATM } from "./models/ATM";
import { Card } from "./models/Card";
import { CashInventory } from "./models/CashInventory";
import { ATMRepository } from "./repository/ATMRepository";
import { InMemoryATMRepo } from "./repository/InMemoryATMRepo";
import { ATMMachine } from "./service/ATMMachine";

class Driver {
    private static section(title: string): void {
        console.log(`\n==================== ${title} ====================`);
    }

    private static createSeedData(): {
        atmRepo: ATMRepository;
        atm1: ATM;
        atm2: ATM;
        card: Card;
    } {
        const account = new Account("AC1ALEX234", "Alex Kingston", 12000);
        const card = new Card("C1AQZ12", "1234", account);

        // CashInventory args: (id, notes2000, notes500, notes200, notes100)
        const atm1 = new ATM("ATM1", ATMStatus.IDLE, new CashInventory("C1", 5, 3, 2, 1));
        const atm2 = new ATM("ATM2", ATMStatus.IDLE, new CashInventory("C2", 2, 4, 0, 1));

        const atmRepo: ATMRepository = new InMemoryATMRepo();
        atmRepo.save(atm1);
        atmRepo.save(atm2);

        return { atmRepo, atm1, atm2, card };
    }

    private static runHappyPath(atmRepo: ATMRepository, atm2: ATM, card: Card): void {
        this.section("1. Happy Path: Insert -> Auth -> Balance -> Withdraw");

        const machine = new ATMMachine(atm2.getATMId(), null, atmRepo);
        machine.insertCard(card);
        machine.enterPin("1234");
        machine.selectOptions("1");
        machine.checkBalance();
        machine.selectOptions("2");
        machine.dispenseCash(1400);

        console.log(`Remaining Account Balance: ₹${card.getAccount().getAccountBalance()}`);
        console.log(`Remaining ATM2 Cash: ₹${atm2.getCashAvailable()}`);
    }

    private static runPinRetryFlow(atmRepo: ATMRepository, atm1: ATM, card: Card): void {
        this.section("2. PIN Retry & Recovery Flow");

        const machine = new ATMMachine(atm1.getATMId(), null, atmRepo);
        machine.insertCard(card);
        machine.enterPin("9999"); // Wrong attempt 1
        machine.enterPin("0000"); // Wrong attempt 2
        machine.enterPin("1234"); // Succeeds on 3rd attempt
        machine.selectOptions("1");
        machine.checkBalance();
        machine.ejectCard();
    }

    private static runInvalidDenominationFlow(atmRepo: ATMRepository, atm2: ATM, card: Card): void {
        this.section("3. Non-Dispensable Amount (e.g., ₹1410)");

        const machine = new ATMMachine(atm2.getATMId(), null, atmRepo);
        machine.insertCard(card);
        machine.enterPin("1234");
        machine.selectOptions("2");
        machine.dispenseCash(1410);

        console.log(`Balance Unchanged: ₹${card.getAccount().getAccountBalance()}`);
    }

    private static runMultiAtmIsolationCheck(atmRepo: ATMRepository, atm1: ATM, atm2: ATM): void {
        this.section("4. Multi-ATM Repository Isolation");

        const fetchedAtm1 = atmRepo.getATMById(atm1.getATMId());
        const fetchedAtm2 = atmRepo.getATMById(atm2.getATMId());

        console.log(`${fetchedAtm1.getATMId()} Cash: ₹${fetchedAtm1.getCashAvailable()}`);
        console.log(`${fetchedAtm2.getATMId()} Cash: ₹${fetchedAtm2.getCashAvailable()}`);
    }

    public static main(): void {
        const { atmRepo, atm1, atm2, card } = this.createSeedData();

        this.runHappyPath(atmRepo, atm2, card);
        this.runPinRetryFlow(atmRepo, atm1, card);
        this.runInvalidDenominationFlow(atmRepo, atm2, card);
        this.runMultiAtmIsolationCheck(atmRepo, atm1, atm2);
    }
}

Driver.main();