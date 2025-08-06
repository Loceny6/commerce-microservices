import { IEventStoreRepository } from "@/domain/repositories/IEventStoreRepository";
import { AggregateState, OrderState, PaymentState, SaleState, StockState } from "@/interface/types/events";

export class ReplyEventUseCase {
    constructor(
        private readonly eventStoreRepo: IEventStoreRepository,
    ) { }

    async execute(aggregateId: string): Promise<AggregateState | null> {
        const events = await this.eventStoreRepo.getEventByAggregateId(aggregateId);
        return this.rebuildAggregateState(events);
    }

    private rebuildAggregateState(events: any[]): AggregateState | null {
        if (events.length === 0) return null;

        const firstEvent = events[0];

        switch (firstEvent.sujet.split(".")[0]) {
            case "commande":
                return this.rebuildOrderState(events);
            case "stock":
                return this.rebuildStockState(events);
            case "payment":
                return this.rebuildPaymentState(events);
            case "vente":
                return this.rebuildSaleState(events);
            default:
                return null;
        }
    }

    private rebuildOrderState(events: any[]): OrderState {
        let state: OrderState = { id: "", status: "unknown", items: [], total: 0 };

        for (const event of events) {
            switch (event.sujet) {
                case "commande.cree":
                    state = {
                        id: event.aggregateId,
                        status: "pending",
                        items: event.payload.items ?? [],
                        total: event.payload.total ?? 0,
                    };
                    break;
                case "stock.reservee":
                    state.status = "stock_reserved";
                    break;
                case "payment.reussi":
                    state.status = "paid";
                    state.paymentStatus = "success";
                    break;
                case "commande.confirmee":
                    state.status = "confirmed";
                    break;
                case "commande.echouee":
                    state.status = "failed";
                    break;
            }
        }
        return state;
    }

    private rebuildStockState(events: any[]): StockState {
        let state: StockState = { productId: "", reserved: false };

        for (const event of events) {
            switch (event.sujet) {
                case "stock.reservee":
                    state = { productId: event.aggregateId, reserved: true };
                    break;
                case "stock.libere":
                    state.reserved = false;
                    break;
            }
        }
        return state;
    }

    private rebuildPaymentState(events: any[]): PaymentState {
        let state: PaymentState = { id: "", status: "unknown", amount: 0 };

        for (const event of events) {
            switch (event.sujet) {
                case "payment.reussi":
                    state = { id: event.aggregateId, status: "success", amount: event.payload.amount ?? 0 };
                    break;
                case "payment.echoue":
                    state = { id: event.aggregateId, status: "failed", amount: event.payload.amount ?? 0 };
                    break;
            }
        }
        return state;
    }
    private rebuildSaleState(events: any[]): SaleState {
        let state: SaleState = { id: "", status: "unknown", amount: 0 };
        for (const event of events) {
            if (event.sujet === "vente.cree") {
                state = { id: event.aggregateId, status: "created", amount: event.payload.amount ?? 0 };
            }
        }
        return state;
    }
}
