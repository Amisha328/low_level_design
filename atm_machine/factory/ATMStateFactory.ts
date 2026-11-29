import { ATMStatus } from "../enums/ATMStatus";
import { ATMMachine } from "../service/ATMMachine";
import { ATMState } from "../state/ATMState";
import { AuthenticatedState } from "../state/AuthenticatedState";
import { CheckBalanceState } from "../state/CheckBalanceState";
import { DispenseCashState } from "../state/DispenseCashState";
import { IdleState } from "../state/IdleState";
import { InsertCardState } from "../state/InsertCardState";

export class ATMStateFactory {
    public static getState(status: ATMStatus, atmMachine: ATMMachine): ATMState {
        switch(status){
            case ATMStatus.IDLE:
                return new IdleState(atmMachine);
            case ATMStatus.CARD_INSERTED:
                return new InsertCardState(atmMachine);
            case ATMStatus.AUTHENTICATED:
                return new AuthenticatedState(atmMachine);
            case ATMStatus.CHECK_BALANCE:
                return new CheckBalanceState(atmMachine);
            case ATMStatus.DISPENSE_CASH:
                return new DispenseCashState(atmMachine);
            case ATMStatus.OUT_OF_SERVICE:
                throw new Error(`ATM is currently OUT OF SERVICE`);
        }
    }
}