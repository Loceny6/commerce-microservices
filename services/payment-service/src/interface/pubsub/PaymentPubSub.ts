import { nats } from "@/infrastructure/nats/nats";
import { NATS_SUBJECTS, Event, EventType } from "../types/events";
import { IPaymentPubSub } from "@/domain/repositories/IPaymentPubSub";
import { CreatePaymentUseCase } from "@/application/usecases/CreatePaymentUseCase";
import { RefundPaymentUseCase } from "@/application/usecases/RefundPaymentUseCase";
import { IPaymentRepository } from "@/domain/repositories/IPaymentRepository";
import { logger } from "@/shared/logger";
import { PaymentDTO } from "../dtos/payement.dto";

export class PaymentPubSub implements IPaymentPubSub {
    constructor(private readonly paymentRepo: IPaymentRepository) { }

    async registerSubscribers() {
        this.subscribeToStockReservedEvents();
        this.subscribeToOrderFailureEvents();
    }

    subscribeToStockReservedEvents(): void {
        nats.subscribe(NATS_SUBJECTS.STOCK_RESERVE, async (event) => {
            await this.createPayment(event);
        });
    }
    subscribeToOrderFailureEvents(): void {
        nats.subscribe(NATS_SUBJECTS.COMMANDE_ECHOUEE, async (event) => {
            await this.refundPayment(event);
        });
    }

    async publishPaymentSucceeded(event: Event<PaymentDTO>): Promise<void> {
        await nats.publish(NATS_SUBJECTS.PAIEMENT_REUSSI, {
            id: event.id || crypto.randomUUID(),
            aggregateId: event.aggregateId,
            sujet: NATS_SUBJECTS.PAIEMENT_REUSSI,
            type: EventType.PaymentSuccess,
            service: "payment-service",
            payload: event.payload,
            timestamp: new Date().toISOString(),
            success: true,
        });
    }

    async publishPaymentFailed(event: Event<PaymentDTO>): Promise<void> {
        await nats.publish(NATS_SUBJECTS.PAIEMENT_ECHOUE, {
            id: event.id || crypto.randomUUID(),
            aggregateId: event.aggregateId,
            sujet: NATS_SUBJECTS.PAIEMENT_ECHOUE,
            type: EventType.PaymentFailed,
            service: "payment-service",
            payload: event.payload,
            timestamp: new Date().toISOString(),
            success: false,
            raison: event.reason,
        });
    }

    async createPayment(event: Event) {
        try {
            const createPaymentUseCase = new CreatePaymentUseCase(this.paymentRepo);
            const result = await createPaymentUseCase.execute(event.payload.payment.amount, event.payload.payment.method);
            event.payload.payment.id = result.id;
            await this.publishPaymentSucceeded(event);
            logger.info("[PaymentService] Paiement créé avec succès:", event.aggregateId);
        } catch (error: any) {
            event.reason = error.message || "Unknown error";
            await this.publishPaymentFailed(event);
            logger.error(`[PaymentService] Erreur lors de la création du paiement: ${error.message }`);
        }
    }

    async refundPayment(event: Event<PaymentDTO>) {
        try {
            const refundPaymentUseCase = new RefundPaymentUseCase(this.paymentRepo);
            await refundPaymentUseCase.execute(event.payload.id);
            logger.info("[PaymentService] Paiement remboursé avec succès:", event.payload.id);
        } catch (error) {
            logger.error("[PaymentService] Erreur lors du remboursement du paiement:", error);
        }
    }
}
