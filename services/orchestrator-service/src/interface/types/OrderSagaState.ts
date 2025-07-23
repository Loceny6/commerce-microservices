import { OrderState } from "@/domain/entities/OrderState";

export interface SagaStepLog {
    stepName: string;
    status: 'success' | 'failure';
    timestamp: string;
    details?: string;
}
export interface OrderSagaState {
    customerId: number;
    status: OrderState;
    currentStep: string;
    steps: SagaStepLog[]
    error?: string;
}

