import { OrderSagaState } from "@/interface/types/OrderSagaState";

export interface ISagaRepository {
    saveSagaLog(sagaData: OrderSagaState): Promise<void>;   
}