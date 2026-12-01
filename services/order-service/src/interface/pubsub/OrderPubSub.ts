import { NATS_SUBJECTS, } from "@/infrastructure/nats/events";
import { nats } from "@/infrastructure/nats/nats";
import { EventType } from "@/domain/entities/OrderState";
import { IOrderPubSub } from "@/domain/repositories/IOrderPubSub";
import { SaleDTO } from "../dtos/sale.dto";
import { Event } from "../types/events";
import { IOrderRepository } from "@/domain/repositories/IOrderRepository";
import { OrderReadModelProjection } from "./OrderReadModelProjection";
import { logger } from "@/shared/logger";
import { eventLatency, eventsConsumed, eventsEmitted, sagaLatencyHistogram, sagaOrderCounter } from "@/infrastructure/prometheus/metrics";
import redisClient from "@/infrastructure/redis/redis-client";

const failed_subjects = [
    NATS_SUBJECTS.STOCK_RESERVATION_ECHOUEE,
    NATS_SUBJECTS.PAIEMENT_ECHOUE,
    NATS_SUBJECTS.VENTE_ENREGISTREMENT_ECHOUEE,
];

const order_models_subjects = [
    NATS_SUBJECTS.COMMANDE_CREE,
    NATS_SUBJECTS.COMMANDE_CONFIRMEE,
    NATS_SUBJECTS.COMMANDE_ECHOUEE,
];

export class OrderPubSub implements IOrderPubSub {
    private readonly orderReadModelProjection: OrderReadModelProjection;
    constructor(private readonly orderRepository: IOrderRepository) {
        this.orderReadModelProjection = new OrderReadModelProjection(orderRepository);
    }

    async registerListeners(): Promise<void> {
        await this.subscribeToSaleCreated();
        await this.subscribeToOrderReadModelEvents();
        for (const subject of failed_subjects) {
            nats.subscribe(subject, async (event: Event) => {
                this.registerMetrics(event.timestamp, subject);
                nats.publish(NATS_SUBJECTS.COMMANDE_ECHOUEE, {
                    id: crypto.randomUUID(),
                    payload: event.payload,
                    aggregateId: event.aggregateId,
                    sujet: NATS_SUBJECTS.COMMANDE_ECHOUEE,
                    type: EventType.OrderFailed,
                    service: "order-service",
                    timestamp: new Date().toISOString(),
                    reason: event.reason || "An error occurred during the order process",
                });
                eventsEmitted.inc({ event_type: NATS_SUBJECTS.COMMANDE_ECHOUEE, service: "order-service" });
                sagaOrderCounter.inc({ status: "failed" });

                logger.info(`[NATS][OrderPubSub] Order failed event published for subject ${subject}: ${event.aggregateId}`);
                logger.error(`[NATS][OrderPubSub] Order failed for subject ${subject}: ${JSON.stringify(event)}`);
            });
        }
    }

    async subscribeToSaleCreated(): Promise<void> {
        nats.subscribe(NATS_SUBJECTS.PAIEMENT_REUSSI, async (event: Event) => {
            this.registerMetrics(event.timestamp, NATS_SUBJECTS.PAIEMENT_REUSSI);
            if (event.aggregateId.startsWith("CMD-")) {
                nats.publish(NATS_SUBJECTS.COMMANDE_CONFIRMEE, {
                    id: crypto.randomUUID(),
                    aggregateId: event.aggregateId,
                    sujet: NATS_SUBJECTS.COMMANDE_CONFIRMEE,
                    type: EventType.OrderConfirmed,
                    service: "order-service",
                    payload: event.payload,
                    timestamp: new Date().toISOString(),
                    success: true,
                });
                await this.calculateSagaDuration(event.aggregateId, 'completed');
                eventsEmitted.inc({ event_type: NATS_SUBJECTS.COMMANDE_CONFIRMEE, service: "order-service" });
                sagaOrderCounter.inc({ status: "completed" });
                logger.info(`[OrderPubSub] Order confirmed event published: ${event.aggregateId}`);
                logger.info(`[OrderPubSub] Order confirmed successfully: ${event.aggregateId}`);
            }
        });
    }

    async subscribeToOrderReadModelEvents(): Promise<void> {
        for (const subject of order_models_subjects) {
            nats.subscribe(subject, async (event: Event<SaleDTO>) => {
                this.registerMetrics(event.timestamp, subject);
                logger.info(`[OrderPubSub] Order event received: ${event.aggregateId} for subject ${subject}`);
                this.orderReadModelProjection.projectOrderEvent(event);
            });
        }
    }

    async publishOrderCreated(event: Event<SaleDTO>): Promise<void> {
        nats.publish(NATS_SUBJECTS.COMMANDE_CREE, {
            id: crypto.randomUUID(),
            aggregateId: event.aggregateId,
            sujet: NATS_SUBJECTS.COMMANDE_CREE,
            type: EventType.OrderCreated,
            payload: event.payload,
            service: "order-service",
            timestamp: new Date().toISOString(),
            success: true,
        });
        await this.calculateSagaDuration(event.aggregateId, 'started');
        eventsEmitted.inc({ event_type: NATS_SUBJECTS.COMMANDE_CREE, service: "order-service" });
        sagaOrderCounter.inc({ status: "started" });
        logger.info(`[OrderPubSub] Order created event published: ${event.aggregateId}`);
    }

    private registerMetrics(eventTime: string, subject: string): void {
        const emittedAt = new Date(eventTime).getTime();
        const consumedAt = Date.now();
        const latencySec = (consumedAt - emittedAt) / 1000;
        eventLatency.observe({ event_type: subject, service: "order-service" }, latencySec);
        eventsConsumed.inc({ event_type: subject, service: "order-service" });

    }
    async calculateSagaDuration(aggregateId: string, status: string = 'started') {
        if (status == 'started') {
            const startKey = `saga:start:${aggregateId}`;
            await redisClient.set(startKey, Date.now(), { EX: 3600 });
            logger.info(`[OrderPubSub] Saga started for aggregate ID: ${aggregateId}`);
            return;
        }
        const startKey = `saga:start:${aggregateId}`;
        const startTime = await redisClient.get(startKey);
        if (!startTime) {
            return;
        }
        const endTime = Date.now();
        const duration = (endTime - Number(startTime)) / 1000;
        sagaLatencyHistogram.observe({ service: "order-service" }, duration);
        await redisClient.del(startKey);
        logger.info(`[OrderPubSub] Saga duration for aggregate ID ${aggregateId}: ${duration} seconds`);
        return duration;
    }
}