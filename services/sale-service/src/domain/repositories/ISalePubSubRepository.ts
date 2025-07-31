import { SaleDTO } from "@/application/dtos/sale.dtos";
import { Event } from "@/interface/types/events";

export interface ISalePubSubRepository {
    publishSaleCreatedEvent(event: Event<SaleDTO>): Promise<void>;
    publishSaleCreatedFailureEvent(event: Event<SaleDTO>): Promise<void>;
    subscribeToPaymentSucceeded(): void;
}
