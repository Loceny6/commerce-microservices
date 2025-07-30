/* eslint-disable @typescript-eslint/no-explicit-any */
import { SagaMachineState, SagaState, SagaStep, SagaStepStatus } from "@/domain/entities/OrderState";
import { ICartRepository } from "@/domain/repositories/ICartRepository";
import { IPaymentRepository } from "@/domain/repositories/IPaymentRepository";
import { ISagaRepository } from "@/domain/repositories/ISagaRepository";
import { ISaleRepository } from "@/domain/repositories/ISaleRepository";
import { IStockRepository } from "@/domain/repositories/IStockRepository";
import { sagaDuration, sagaFailures, sagaStatus, sagaSuccess, sagaSteps, sagaMachineStatus } from "@/infrastructure/prometheus/metrics";
import { OrderSagaState } from "@/interface/types/OrderSagaState";
import { createLogger } from "@/shared/logger";

export class CreateOrderSaga {
    private readonly sagaLogger = createLogger('saga');
    constructor(
        private readonly cartRepository: ICartRepository,
        private readonly stockRepository: IStockRepository,
        private readonly paymentRepository: IPaymentRepository,
        private readonly saleRepository: ISaleRepository,
        private readonly sagaLogRepository: ISagaRepository
    ) { }

    async execute(customerId: number): Promise<OrderSagaState> {
        let paymentId: number | null = null;
        let isReserved: boolean = false;
        const start = Date.now();
        const sagaState: OrderSagaState = {
            customerId,
            status: SagaState.Pending,
            currentState: SagaMachineState.Initializing,
            steps: []
        };

        const cart = await this.cartRepository.getCartByCustomerId(customerId);


        try {
            // Vérification du panier
            if (!cart || cart?.items.length === 0) {
                const errorMessage = "Cart is empty or does not exist";
                this.addStep(sagaState, SagaStep.ValidateCart, SagaStepStatus.CartValidationFailed, errorMessage);
                throw new Error(errorMessage);
            }
            this.addStep(sagaState, SagaStep.ValidateCart, SagaStepStatus.CartValidationSuccess);

            // Stock reservation
            sagaState.currentState = SagaMachineState.ReservingStock;
            isReserved = await this.stockRepository.reserve(1, cart.items);
            if (!isReserved) {
                const errorMessage = "Failed to reserve stock";
                this.addStep(sagaState, SagaStep.ReserveStock, SagaStepStatus.StockReservationFailed, errorMessage);
                throw new Error(errorMessage);
            }
            this.addStep(sagaState, SagaStep.ReserveStock, SagaStepStatus.StockReserved);

            // Paiement
            sagaState.currentState = SagaMachineState.ProcessingPayment;
            const totalAmount = cart.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
            paymentId = await this.paymentRepository.pay({ amount: totalAmount, method: 'CARD' });
            if (!paymentId) {
                const errorMessage = "Payment failed";
                this.addStep(sagaState, SagaStep.ProcessPayment, SagaStepStatus.PaymentFailed, errorMessage);
                throw new Error(errorMessage);
            }
            this.addStep(sagaState, SagaStep.ProcessPayment, SagaStepStatus.PaymentSuccess);

            // Création de la vente
            sagaState.currentState = SagaMachineState.CreatingSale;
            const isCreated = await this.saleRepository.createSale({
                userId: customerId,
                userType: 'CUSTOMER',
                storeId: 1,
                paymentId,
                items: cart.items.map(item => ({
                    productId: item.productId,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice
                })),
            });
            if (!isCreated) {
                const errorMessage = "Failed to create sale";
                this.addStep(sagaState, SagaStep.CreateSale, SagaStepStatus.SaleRecordFailed, errorMessage);
                throw new Error(errorMessage);
            }
            this.addStep(sagaState, SagaStep.CreateSale, SagaStepStatus.SaleRecorded);
            
            // Nettoyage du panier
            sagaState.currentState = SagaMachineState.ClearingCart;
            const isCleared = await this.cartRepository.clearCart(customerId);
            this.addStep(sagaState, SagaStep.ClearCart, isCleared ? SagaStepStatus.CartCleared : SagaStepStatus.CartClearFailed, isCleared ? undefined : 'Failed to clear cart');
            
            sagaState.status = SagaState.Completed;
            this.addStep(sagaState, SagaStep.ConfirmOrder, SagaStepStatus.OrderConfirmed);
            return sagaState;
        } catch (error: any) {
            sagaState.error = error.message;
            sagaState.status = SagaState.Failed;
            this.addStep(sagaState, SagaStep.ConfirmOrder, SagaStepStatus.OrderFailed, sagaState.error);
            await this.processCompasation(paymentId, isReserved, sagaState, cart);
            throw new Error("Échec de la création de la commande: " + error.message);
        } finally {
            this.setupSagaMetrics(sagaState, start);
            await this.sagaLogRepository.saveSagaLog(sagaState);
        }
    }

    private async processCompasation(paymentId: number | null, isReserved: boolean, sagaState: OrderSagaState, cart: any): Promise<void> {
        if (paymentId !== null) {
            sagaState.currentState = SagaMachineState.RefundingPayment;
            const isRefunded = await this.paymentRepository.refund(paymentId);
            if (isRefunded) {
                this.addStep(sagaState, SagaStep.RefundPayment, SagaStepStatus.PaymentRefunded);
            }
            this.addStep(sagaState, SagaStep.RefundPayment, SagaStepStatus.PaymentRefundFailed, 'Failed to refund payment');
        }
        if (isReserved) {
            sagaState.currentState = SagaMachineState.ReleasingStock;
            const isReleased = await this.stockRepository.release(1, cart.items);
            if (!isReleased) {
                this.addStep(sagaState, SagaStep.ReleaseStock, SagaStepStatus.StockReleaseFailed, 'Failed to release stock');
            }
            this.addStep(sagaState, SagaStep.ReleaseStock, SagaStepStatus.StockReleased);
        }
    }


    private createStep(stepName: string, status: string, details?: string) {
        return {
            stepName,
            status,
            timestamp: new Date().toISOString(),
            ...(details ? { details } : {})
        };
    }

    private addStep(sagaState: OrderSagaState, stepName: string, status: string, details?: string) {
        sagaState.steps.push(this.createStep(stepName, status, details));
        this.sagaLogger.info({ step: stepName, stepStatus: status, state: sagaState.status, customerId: sagaState.customerId });
    }


    private setupSagaMetrics(sagaState: OrderSagaState, start: number): void {
        if (sagaState.status === SagaState.Failed) {
            sagaFailures.inc();
        }
        if (sagaState.status === SagaState.Completed) {
            sagaSuccess.inc();
        }
        sagaStatus.inc({ sagaStatus: sagaState.status });
        sagaMachineStatus.inc({ machineStatus: sagaState.currentState });
        const duration = (Date.now() - start) / 1000;
        sagaDuration.observe({ status: sagaState.status }, duration);
        sagaState.steps.forEach(step => {
            sagaSteps.inc({ stepName: step.stepName, status: step.status });
        });
    }
}
