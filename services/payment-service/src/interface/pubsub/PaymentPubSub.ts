import { nats } from "@/infrastructure/nats/nats";
import { NATS_SUBJECTS, Event, EventType } from "../types/events";
import { IPaymentPubSub } from "@/domain/repositories/IPaymentPubSub";
import { CreatePaymentUseCase } from "@/application/usecases/CreatePaymentUseCase";
import { RefundPaymentUseCase } from "@/application/usecases/RefundPaymentUseCase";
import { IPaymentRepository } from "@/domain/repositories/IPaymentRepository";
import { logger } from "@/shared/logger";
import { PaymentDTO } from "../dtos/payement.dto";
import redisClient from "@/infrastructure/redis/redis-client";
import { eventLatency, eventsConsumed, eventsEmitted } from "@/shared/metrics";

export class PaymentPubSub implements IPaymentPubSub {
    constructor(private readonly paymentRepo: IPaymentRepository) { }

    async registerSubscribers() {
        this.subscribeToStockReservedEvents();
        this.subscribeToOrderFailureEvents();
    }

    subscribeToStockReservedEvents(): void {
        nats.subscribe(NATS_SUBJECTS.STOCK_RESERVE, async (event) => {
            this.registerMetrics(event.timestamp, EventType.StockReserved);
            await this.createPayment(event);
        });
    }
    subscribeToOrderFailureEvents(): void {
        nats.subscribe(NATS_SUBJECTS.COMMANDE_ECHOUEE, async (event) => {
            this.registerMetrics(event.timestamp, EventType.OrderFailed);
            await this.refundPayment(event);
        });
    }
    async publishPaymentSucceeded(event: Event<PaymentDTO>): Promise<void> {
        const paymentSucceededEvent: Event<PaymentDTO> = {
            id: crypto.randomUUID(),
            aggregateId: event.aggregateId,
            sujet: NATS_SUBJECTS.PAIEMENT_REUSSI,
            type: EventType.PaymentSuccess,
            service: "payment-service",
            payload: event.payload,
            timestamp: new Date().toISOString(),
            success: true,
        };
        await nats.publish(NATS_SUBJECTS.PAIEMENT_REUSSI, {
            ...paymentSucceededEvent
        });
        eventsEmitted.inc({ event_type: EventType.PaymentSuccess, service: "payment-service" });
    }
    async publishPaymentFailed(event: Event<PaymentDTO>): Promise<void> {
        const stockReservationFailedEvent: Event<PaymentDTO> = {
            id: crypto.randomUUID(),
            aggregateId: event.aggregateId,
            sujet: NATS_SUBJECTS.PAIEMENT_ECHOUE,
            type: EventType.PaymentFailed,
            service: "payment-service",
            payload: event.payload,
            timestamp: new Date().toISOString(),
            success: false,
            reason: event.reason || "An error occurred during the payment process",
        };
        await nats.publish(NATS_SUBJECTS.PAIEMENT_ECHOUE, {
            ...stockReservationFailedEvent
        });
        eventsEmitted.inc({ event_type: EventType.PaymentFailed, service: "payment-service" });
        logger.error(`[PaymentService] Payment failed for order ${event.aggregateId}: ${event.reason}`);
        logger.info(`Payment failed event published: ${JSON.stringify(stockReservationFailedEvent)}`);
    }

    async createPayment(event: Event) {
        try {
            const paymentKey = `payment:created:${event.aggregateId}`;
            if (await redisClient.exists(paymentKey)) {
                return;
            }
            const createPaymentUseCase = new CreatePaymentUseCase(this.paymentRepo);
            const result = await createPaymentUseCase.execute(event.payload.payment.amount, event.payload.payment.method);
            event.payload.payment.id = result.id;
            await redisClient.set(paymentKey, "1", { EX: 3600 });
            await this.publishPaymentSucceeded(event);
            logger.info(`[PaymentService] Paiement créé avec succès: ${event.aggregateId}`);
            logger.info(`Payment details: ${JSON.stringify(event.payload.payment)}`);
            logger.info(`Event details: ${JSON.stringify(event)}`);
        } catch (error: any) {
            event.reason = error.message || "Unknown error";
            await this.publishPaymentFailed(event);
            logger.error(`[PaymentService] Erreur lors de la création du paiement: ${error.message}`);
        }
    }

    async refundPayment(event: Event<PaymentDTO>) {
        try {
            const refundKey = `payment:refunded:${event.aggregateId}`;
            const paymentKey = `payment:created:${event.aggregateId}`;
            if (!await redisClient.exists(paymentKey) || await redisClient.exists(refundKey)) {
                return;
            }
            const refundPaymentUseCase = new RefundPaymentUseCase(this.paymentRepo);
            await refundPaymentUseCase.execute(event.payload.id);
            await redisClient.set(refundKey, "1", { EX: 3600 });
            logger.info(`[PaymentService] Paiement remboursé avec succès: ${event.payload.id}`);
        } catch (error: any) {
            logger.error(`[PaymentService] Erreur lors du remboursement du paiement: ${error.message}`);
        }
    }
    private registerMetrics(eventTime: string, subject: string): void {
        const emittedAt = new Date(eventTime).getTime();
        const consumedAt = Date.now();
        const latencySec = (consumedAt - emittedAt) / 1000;
        eventLatency.observe({ event_type: subject, service: "payment-service" }, latencySec);
        eventsConsumed.inc({ event_type: subject, service: "payment-service" });

    }
}
