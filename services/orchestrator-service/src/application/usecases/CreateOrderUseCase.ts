/* eslint-disable @typescript-eslint/no-explicit-any */
import { SagaState, SagaStep } from "@/domain/entities/OrderState";
import { ICartRepository } from "@/domain/repositories/ICartRepository";
import { IPaymentRepository } from "@/domain/repositories/IPaymentRepository";
import { ISagaRepository } from "@/domain/repositories/ISagaRepository";
import { ISaleRepository } from "@/domain/repositories/ISaleRepository";
import { IStockRepository } from "@/domain/repositories/IStockRepository";
import { sagaDuration, sagaFailures, sagaStatus, sagaSuccess } from "@/infrastructure/prometheus/metrics";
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
        const start = Date.now();
        const sagaState: OrderSagaState = {
            customerId,
            status: SagaState.Pending,
            currentStep: 'Démarrage de la commande',
            steps: [this._createStep(SagaStep.Initialize, 'success')]
        };

        const cart = await this.cartRepository.getCartByCustomerId(customerId);
        if (!cart) {
            sagaState.error = "Cart is empty or does not exist";
            sagaState.status = SagaState.Failed;
            this._addStep(sagaState, SagaStep.ValidateCart, 'failure', sagaState.error);
            await this.sagaLogRepository.saveSagaLog(sagaState);
            throw new Error("Cart is empty or does not exist");
        }
        if (!cart.items || cart.items.length === 0) {
            sagaState.error = "Cart is empty or does not exist";
            sagaState.status = SagaState.Failed;
            this._addStep(sagaState, SagaStep.ValidateCart, 'failure', sagaState.error);
            await this.sagaLogRepository.saveSagaLog(sagaState);
            throw new Error("Cart is empty or does not exist");
        }
        this._addStep(sagaState, SagaStep.ValidateCart, 'success');

        for (const item of cart.items) {
            const available = await this.stockRepository.checkStockAvailability(1, item.productId, item.quantity);
            if (!available) {
                sagaState.error = `Insufficient stock for product ${item.productId}`;
                sagaState.status = SagaState.Failed;
                this._addStep(sagaState, SagaStep.CheckStock, 'failure', sagaState.error);
                throw new Error(`Insufficient stock for product ${item.productId}`);
            }
        }
        this._addStep(sagaState, SagaStep.CheckStock, 'success');
        try {
            // Stock reservation
            sagaState.currentStep = 'Réservation du stock'
            await this.stockRepository.reserve(1, cart.items);
            this._addStep(sagaState, SagaStep.ReserveStock, 'success');


            // Paiement
            sagaState.currentStep = 'Paiment'
            const totalAmount = cart.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
            const payment = await this.paymentRepository.pay({ amount: totalAmount, method: 'CARD' });
            paymentId = payment.paymentId;
            this._addStep(sagaState, SagaStep.ProcessPayment, 'success');

            // Création de la vente
            await this.saleRepository.createSale({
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
            sagaState.status = SagaState.Completed;
            this._addStep(sagaState, 'Commande confirmé', 'success');

            await this.cartRepository.clearCart(customerId);
            this._addStep(sagaState, 'Panier vidé', 'success');

            return sagaState;
        } catch (error: any) {
            sagaState.error = error.message;
            sagaState.status = SagaState.Failed;
            this._addStep(sagaState, 'Échec de la commande', 'failure', error.message);

            if (paymentId !== null) {
                await this.paymentRepository.refund(paymentId);
                this._addStep(sagaState, SagaStep.RefundPayment, 'success');
            }
            await this.stockRepository.release(1, cart.items);
            this._addStep(sagaState, SagaStep.ReleaseStock, 'success');

            await this.sagaLogRepository.saveSagaLog(sagaState);
            throw new Error("Saga échouée — voir logs ou stockage saga");
        } finally {
            this._setupSagaMetrics(sagaState, start);
            await this.sagaLogRepository.saveSagaLog(sagaState);
        }
    }

    private _createStep(stepName: string, status: 'success' | 'failure', details?: string) {
        return {
            stepName,
            status,
            timestamp: new Date().toISOString(),
            ...(details ? { details } : {})
        };
    }

    private _addStep(sagaState: OrderSagaState, stepName: string, status: 'success' | 'failure', details?: string) {
        sagaState.currentStep = stepName;
        sagaState.steps.push(this._createStep(stepName, status, details));
        this.sagaLogger.info({ step: stepName, stepStatus: status, state: sagaState.status, customerId: sagaState.customerId });
    }


    private _setupSagaMetrics(sagaState: OrderSagaState, start: number): void {
        if (sagaState.status === SagaState.Failed) {
            sagaFailures.inc();
        }
        if (sagaState.status === SagaState.Completed) {
            sagaSuccess.inc();
        }
        sagaStatus.inc({ sagaStatus: sagaState.status });
        const duration = (Date.now() - start) / 1000;
        sagaDuration.observe({ status: sagaState.status }, duration);
    }


}
