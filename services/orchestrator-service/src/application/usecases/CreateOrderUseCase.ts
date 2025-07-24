/* eslint-disable @typescript-eslint/no-explicit-any */
import { OrderState } from "@/domain/entities/OrderState";
import { ICartRepository } from "@/domain/repositories/ICartRepository";
import { IPaymentRepository } from "@/domain/repositories/IPaymentRepository";
import { ISagaRepository } from "@/domain/repositories/ISagaRepository";
import { ISaleRepository } from "@/domain/repositories/ISaleRepository";
import { IStockRepository } from "@/domain/repositories/IStockRepository";
import { sagaDuration, sagaFailures, sagaStepsDuration, sagaStepsReached, sagaStepsSuccess } from "@/infrastructure/prometheus/metrics";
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
            status: OrderState.Pending,
            currentStep: 'Démarrage de la commande',
            steps: [this._createStep('Commande créée', 'success')]
        };
        this._recordSagaStep(sagaState, 'Démarrage de la commande', 'success', start);

        const cart = await this.cartRepository.getCartByCustomerId(customerId);
        if (!cart) {
            throw new Error("Cart is empty or does not exist");
        }
        if (!cart.items || cart.items.length === 0) {
            throw new Error("Cart is empty or does not exist");
        }

        for (const item of cart.items) {
            const available = await this.stockRepository.checkStockAvailability(1, item.productId, item.quantity);
            if (!available) {
                sagaState.error = `Insufficient stock for product ${item.productId}`;
                sagaState.status = OrderState.Failed;
                this._recordSagaStep(sagaState, 'Échec de la commande', 'failure', start, sagaState.error);
                throw new Error(`Insufficient stock for product ${item.productId}`);
            }
        }

        try {
            // Stock reservation
            await this.stockRepository.reserve(1, cart.items);
            sagaState.status = OrderState.StockReserved;

            this._recordSagaStep(sagaState, 'Stock réservé', 'success', start);


            // Paiement
            const totalAmount = cart.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
            const payment = await this.paymentRepository.pay({ amount: totalAmount, method: 'CARD' });
            paymentId = payment.paymentId;
            sagaState.status = OrderState.PaymentProcessed;
            this._recordSagaStep(sagaState, 'Paiement effectué', 'success', start);

            // Création de la vente
            await this.saleRepository.createSale({
                userId: customerId,
                userType: 'CUSTOMER',
                storeId: 1,
                items: cart.items,
                paymentId,
                createdAt: new Date()
            });
            sagaState.status = OrderState.Completed;
            this._recordSagaStep(sagaState, 'Commande confirmé', 'success', start);

            await this.cartRepository.clearCart(customerId);
            this._recordSagaStep(sagaState, 'Panier vidé', 'success', start);
            
            return sagaState;
        } catch (error: any) {
            sagaState.error = error.message;
            sagaState.status = OrderState.Failed;
            this._recordSagaStep(sagaState, 'Échec de la commande', 'failure', start, error.message);

            if (paymentId !== null) {
                await this.paymentRepository.refund(paymentId);
                this._addStep(sagaState, 'Remboursement effectué', 'success');
                this._recordSagaStep(sagaState, 'Remboursement effectué', 'success', start);
            }

            await this.stockRepository.release(1, cart.items);
            this._addStep(sagaState, 'Stock libéré', 'success');
            this._logStep(sagaState);
            this._setupSagaMetrics(sagaState, start);

            await this.sagaLogRepository.saveSagaLog(sagaState);
            return sagaState;
        } finally {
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
    }

    private _logStep(sagaState: OrderSagaState) {
        this.sagaLogger.info({ step: sagaState.currentStep, state: sagaState.status, customerId: sagaState.customerId });
    }

    private _setupSagaMetrics(sagaState: OrderSagaState, start: number): void {
        sagaState.steps.forEach(step => {
            sagaStepsReached.inc({ step: step.stepName });
        });
        if (sagaState.status === OrderState.Failed) {
            sagaFailures.inc();
        }
        const duration = (Date.now() - start) / 1000;
        sagaDuration.observe({ status: sagaState.status }, duration);
        sagaStepsDuration.observe({ step: sagaState.currentStep }, duration);
        sagaStepsSuccess.inc({ step: sagaState.currentStep });
    }

    private _recordSagaStep(
        sagaState: OrderSagaState,
        label: string,
        status: 'success' | 'failure',
        startTime: number,
        message?: string
    ): void {
        this._addStep(sagaState, label, status, message);
        this._logStep(sagaState);
        this._setupSagaMetrics(sagaState, startTime);
    }

}
