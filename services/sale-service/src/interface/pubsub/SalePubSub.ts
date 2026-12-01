import { CreateSaleUseCase } from "@/application/usecases/create-sale";
import { ISalePubSubRepository } from "@/domain/repositories/ISalePubSubRepository";
import { ISaleRepository } from "@/domain/repositories/sale.repository";
import { nats } from "@/infrastructure/nats/nats";
import { NATS_SUBJECTS, Event, EventType } from "../types/events";
import { SaleDTO } from "@/application/dtos/sale.dtos";
import { eventLatency, eventsConsumed, eventsEmitted } from "@/shared/metrics";
import { logger } from "@/shared/logger";

export class SalePubSub implements ISalePubSubRepository {
    constructor(private readonly saleRepository: ISaleRepository) { }
    async registerSubscribers() {
        this.subscribeToPaymentSucceeded();
        logger.info("[SaleService] Registering NATS subscribers for sale-service");
    }
    subscribeToPaymentSucceeded(): void {
        nats.subscribe(NATS_SUBJECTS.PAIEMENT_REUSSI, async (event: Event<SaleDTO>) => {
            this.registerMetrics(event.timestamp, NATS_SUBJECTS.PAIEMENT_REUSSI);
            await this.createSale(event)
        });
    }

    public async publishSaleCreatedEvent(event: Event<SaleDTO>): Promise<void> {
        await nats.publish(NATS_SUBJECTS.VENTE_ENREGISTREE, {
            id: crypto.randomUUID(),
            aggregateId: event.aggregateId,
            sujet: NATS_SUBJECTS.VENTE_ENREGISTREE,
            type: EventType.SaleRecorded,
            service: "sale-service",
            payload: event.payload,
            timestamp: new Date().toISOString(),
            success: true,
        });
        logger.info(`[SaleService] Sale created successfully for order ${event.aggregateId}`);
        eventsEmitted.inc({ event_type: NATS_SUBJECTS.VENTE_ENREGISTREE, service: "sale-service" });
    }

    public async publishSaleCreatedFailureEvent(event: Event<SaleDTO>): Promise<void> {
        await nats.publish(NATS_SUBJECTS.VENTE_ENREGISTREMENT_ECHOUEE, {
            id: crypto.randomUUID(),
            aggregateId: event.aggregateId,
            sujet: NATS_SUBJECTS.VENTE_ENREGISTREMENT_ECHOUEE,
            type: EventType.SaleRecordFailed,
            service: "sale-service",
            payload: event.payload,
            timestamp: new Date().toISOString(),
            success: false,
        });
        logger.error(`[SaleService] Sale creation failed for order ${event.aggregateId}: ${event.reason}`);
        eventsEmitted.inc({ event_type: NATS_SUBJECTS.VENTE_ENREGISTREMENT_ECHOUEE, service: "sale-service" });
    }

    async createSale(event: Event<SaleDTO>): Promise<void> {
        try {
            const uc = new CreateSaleUseCase(this.saleRepository);
            await uc.execute(event.payload);
            await this.publishSaleCreatedEvent(event);
            console.log("[SaleService] Sale created successfully:", event.aggregateId);
        } catch (error) {
            console.error("[SaleService] Error creating sale:", error);
            await this.publishSaleCreatedFailureEvent(event);
        }
    }
    private registerMetrics(eventTime: string, subject: string): void {
        const emittedAt = new Date(eventTime).getTime();
        const consumedAt = Date.now();
        const latencySec = (consumedAt - emittedAt) / 1000;
        eventLatency.observe({ event_type: subject, service: "sale-service" }, latencySec);
        eventsConsumed.inc({ event_type: subject, service: "sale-service" });
    }
}   