import { SagaState } from "@/domain/entities/OrderState";

export interface SagaStepLog {
    stepName: string;
    status: string;
    timestamp: string;
    details?: string;
}
export interface OrderSagaState {
    customerId: number;
    status: SagaState;
    currentState: string;
    steps: SagaStepLog[]
    error?: string;
}

