import { CreateSaleUseCase } from "@/application/usecases/create-sale";
import { ISalePubSubRepository } from "@/domain/repositories/ISalePubSubRepository";
import { ISaleRepository } from "@/domain/repositories/sale.repository";
import { nats } from "@/infrastructure/nats/nats";
import { NATS_SUBJECTS, Event } from "../types/events";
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
        const sujet = event.sujet.startsWith('vente.') ? event.sujet : NATS_SUBJECTS.COMMANDE_VENTE_ENREGISTREE;
        await nats.publish(sujet, {
            aggregateId: event.aggregateId,
            sujet: sujet,
            type: "SaleCreated",
            service: "sale-service",
            payload: event.payload,
            timestamp: new Date().toISOString(),
            success: true,
        });
    }

    public async publishSaleCreatedFailureEvent(event: Event<SaleDTO>): Promise<void> {
        const sujet = event.sujet.startsWith('vente.') ? event.sujet : NATS_SUBJECTS.COMMANDE_VENTE_ENREGISTREMENT_ECHOUEE;
        await nats.publish(sujet, {
            aggregateId: event.aggregateId,
            sujet: sujet,
            type: "SaleCreatedFailure",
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