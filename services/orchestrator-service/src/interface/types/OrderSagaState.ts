import { SagaState } from "@/domain/entities/OrderState";

export interface SagaStepLog {
    stepName: string;
    status: 'success' | 'failure';
    timestamp: string;
    details?: string;
}
export interface OrderSagaState {
    customerId: number;
    status: SagaState;
    currentStep: string;
    steps: SagaStepLog[]
    error?: string;
}

