import { NATS_SUBJECTS, } from "@/infrastructure/nats/events";
import { nats } from "@/infrastructure/nats/nats";
import { EventType } from "@/domain/entities/OrderState";
import { IOrderPubSub } from "@/domain/repositories/IOrderPubSub";
import { SaleDTO } from "../dtos/sale.dto";
import { Event } from "../types/events";

const failed_subjects = [
    NATS_SUBJECTS.STOCK_RESERVATION_ECHOUEE,
    NATS_SUBJECTS.PAIEMENT_ECHOUE,
    NATS_SUBJECTS.VENTE_ENREGISTREMENT_ECHOUEE,
];
export class OrderPubSub implements IOrderPubSub {
    /**
     * Enregistre les écouteurs NATS pour les événements de commande qui échouent.
     * @returns {Promise<void>}
     */
    async registerListeners(): Promise<void> {
        await this.subscribeToSaleCreated();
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
                console.error(`[NATS][OrderPubSub] Order failed for subject ${subject}:`, event);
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
                console.log("[OrderPubSub] Order confirmed successfully:", event.aggregateId);
            }
        });
    }

    /**
     * Publie un événement de création de commande sur NATS.
     * @param {Event<SaleDTO>} event - L'événement de création de commande à publier.
     * @returns {Promise<void>}
     */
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
        console.log("[OrderPubSub] Order created event published:", event.aggregateId);
    }


}