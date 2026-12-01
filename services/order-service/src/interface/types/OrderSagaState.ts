import { OrderState } from "@/domain/entities/OrderState";

export interface SagaStepLog {
    stepName: string;
    status: string;
    timestamp: string;
    details?: string;
}
export interface OrderSagaState {
    customerId: number;
    status: OrderState;
    currentState: string;
    steps: SagaStepLog[]
    error?: string;
}

