import { CreateSaleUseCase } from "@/application/usecases/create-sale";
import { ISalePubSubRepository } from "@/domain/repositories/ISalePubSubRepository";
import { ISaleRepository } from "@/domain/repositories/sale.repository";
import { nats } from "@/infrastructure/nats/nats";
import { NATS_SUBJECTS, Event, EventType } from "../types/events";
import { SaleDTO } from "@/application/dtos/sale.dtos";

export class SalePubSub implements ISalePubSubRepository {
    constructor(private readonly saleRepository: ISaleRepository) { }
    async registerSubscribers() {
        this.subscribeToPaymentSucceeded();
    }
    subscribeToPaymentSucceeded(): void {
        nats.subscribe(NATS_SUBJECTS.PAIEMENT_REUSSI, async (event) => {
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
    }

    async createSale(event: Event<SaleDTO>): Promise<void> {
        try {
            const uc = new CreateSaleUseCase(this.saleRepository);
            await uc.execute(event.payload);
            await this.publishSaleCreatedEvent(event);
            console.log("[SaleService] Sale created successfully:", event.aggregateId);
        } catch (error: any) {
            console.error("[SaleService] Error creating sale:", error);
            await this.publishSaleCreatedFailureEvent(event);
        }
    }
}   