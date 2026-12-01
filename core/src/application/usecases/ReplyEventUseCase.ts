import { EventStore } from "@/domain/entities/EventStore";
import { IEventStoreRepository } from "@/domain/repositories/IEventStoreRepository";
import { AggregateState, OrderState, PaymentState, SaleState, StockState } from "@/interface/types/events";

function payloadFields(payload: EventStore["payload"]) {
    return payload && typeof payload === "object" && !Array.isArray(payload) ? payload : {};
}

function eventAmount(payload: EventStore["payload"]): number {
    const { amount } = payloadFields(payload);
    return typeof amount === "number" ? amount : 0;
}

export class ReplyEventUseCase {
    constructor(
        private readonly eventStoreRepo: IEventStoreRepository,
    ) { }

    async execute(aggregateId: string): Promise<{ state: AggregateState, eventCount: number } | null> {
        const events = await this.eventStoreRepo.getEventByAggregateId(aggregateId);
        const state = this.rebuildAggregateState(events);
        if (!state) return null;
        return { state, eventCount: events.length };
    }

    private rebuildAggregateState(events: EventStore[]): AggregateState | null {
        if (events.length === 0) return null;

        const firstEvent = events[0];

        switch (firstEvent.subject.split(".")[0]) {
            case "commande":
                return this.rebuildOrderState(events);
            case "stock":
                return this.rebuildStockState(events);
            case "paiement":
                return this.rebuildPaymentState(events);
            case "vente":
                return this.rebuildSaleState(events);
            default:
                return null;
        }
    }

    private rebuildOrderState(events: EventStore[]): OrderState {
        let state: OrderState = { id: "", status: "unknown", items: [], total: 0 };

        for (const event of events) {
            switch (event.subject) {
                case "commande.cree": {
                    const { items, payment } = payloadFields(event.payload);
                    state = {
                        id: event.aggregateId,
                        status: "pending",
                        items: Array.isArray(items) ? items : [],
                        total: eventAmount(payment),
                    };
                    break;
                }
                case "stock.reserve":
                    state.status = "stock_reserved";
                    state.stockStatus = "reserved";
                    break;
                case "stock.reserve.echoue":
                    state.status = "stock_reservation_failed";
                    state.stockStatus = "failed";
                    break;
                case "paiement.reussi":
                    state.status = "paid";
                    state.paymentStatus = "success";
                    break;
                case "paiement.echoue":
                    state.status = "payment_failed";
                    state.paymentStatus = "failed";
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

    private rebuildStockState(events: EventStore[]): StockState {
        let state: StockState = { productId: "", reserved: false };

        for (const event of events) {
            switch (event.subject) {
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

    private rebuildPaymentState(events: EventStore[]): PaymentState {
        let state: PaymentState = { id: "", status: "unknown", amount: 0 };

        for (const event of events) {
            switch (event.subject) {
                case "payment.reussi":
                    state = { id: event.aggregateId, status: "success", amount: eventAmount(event.payload) };
                    break;
                case "payment.echoue":
                    state = { id: event.aggregateId, status: "failed", amount: eventAmount(event.payload) };
                    break;
            }
        }
        return state;
    }
    private rebuildSaleState(events: EventStore[]): SaleState {
        let state: SaleState = { id: "", status: "unknown", amount: 0 };
        for (const event of events) {
            if (event.subject === "vente.cree") {
                state = { id: event.aggregateId, status: "created", amount: eventAmount(event.payload) };
            }
        }
        return state;
    }
}
