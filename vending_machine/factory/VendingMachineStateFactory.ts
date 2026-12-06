import { ReturnChangeState } from './../state/ReturnChangeState';
import { DispenseProductState } from './../state/DispenseProductState';
import { InsertMoneyState } from './../state/InsertMoneyState';
import { SelectProductState } from './../state/SelectProductState';
import { MachineStatus } from '../enums/MachineStatus';
import { IdleState } from '../state/IdleState';
import { VendingMachineState } from './../state/VendingMachineState';
import { ProcessRequest } from '../state/ProcessRequestState';
import { VendingMachineService } from '../service/VendingMachineService';

export class VendingMachineStateFactory {
    public static getState(vendingMachine: VendingMachineService, status: MachineStatus): VendingMachineState {
        switch(status){
            case MachineStatus.IDLE:
                return new IdleState(vendingMachine);
            case MachineStatus.SELECT_PRODUCT:
                return new SelectProductState(vendingMachine);
            case MachineStatus.INSERT_MONEY:
                return new InsertMoneyState(vendingMachine);
            case MachineStatus.PROCESSING:
                return new ProcessRequest(vendingMachine);
            case MachineStatus.DISPENSE_PRODUCT:
                return new DispenseProductState(vendingMachine);
            case MachineStatus.RETURN_CHANGE:
                return new ReturnChangeState(vendingMachine);
            case MachineStatus.OUT_OF_SERVICE:
                throw new Error(`Vending Machine is currently OUT OF SERVICE`);
        }
    }
}