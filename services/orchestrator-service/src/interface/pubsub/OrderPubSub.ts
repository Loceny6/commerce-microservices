import { NATS_SUBJECTS, } from "@/infrastructure/nats/events";
import { nats } from "@/infrastructure/nats/nats";
import { EventType } from "@/domain/entities/OrderState";
import { IOrderPubSub } from "@/domain/repositories/IOrderPubSub";
import { SaleDTO } from "../dtos/sale.dto";
import { Event } from "../types/events";
import { IOrderRepository } from "@/domain/repositories/IOrderRepository";
import { OrderReadModelProjection } from "./OrderReadModelProjection";
import { logger } from "@/shared/logger";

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
            nats.subscribe(subject, async (event) => {
                nats.publish(NATS_SUBJECTS.COMMANDE_ECHOUEE, {
                    id: crypto.randomUUID(),
                    payload: event.payload,
                    aggregateId: event.aggregateId,
                    sujet: NATS_SUBJECTS.COMMANDE_ECHOUEE,
                    type: EventType.OrderFailed,
                    service: "orchestrator-service",
                    timestamp: new Date().toISOString(),
                    reason: event.reason || "An error occurred during the order process",
                });
                logger.error(`[NATS][OrderPubSub] Order failed for subject ${subject}: ${JSON.stringify(event)}`);
            });
        }
    }

    async subscribeToSaleCreated(): Promise<void> {
        nats.subscribe(NATS_SUBJECTS.VENTE_ENREGISTREE, async (event) => {

            if (event.aggregateId.startsWith("CMD-")) {
                nats.publish(NATS_SUBJECTS.COMMANDE_CONFIRMEE, {
                    id: crypto.randomUUID(),
                    aggregateId: event.aggregateId,
                    sujet: NATS_SUBJECTS.COMMANDE_CONFIRMEE,
                    type: EventType.OrderConfirmed,
                    service: "orchestrator-service",
                    payload: event.payload,
                    timestamp: new Date().toISOString(),
                    success: true,
                });
                logger.info(`[OrderPubSub] Order confirmed successfully: ${event.aggregateId}`);
            }
        });
    }

    async subscribeToOrderReadModelEvents(): Promise<void> {
        for (const subject of order_models_subjects) {
            nats.subscribe(subject, async (event) => {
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
            service: "orchestrator-service",
            timestamp: new Date().toISOString(),
            success: true,
        });
        logger.info(`[OrderPubSub] Order created event published: ${event.aggregateId}`);
    }
}