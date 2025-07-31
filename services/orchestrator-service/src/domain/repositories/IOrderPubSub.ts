import { SaleDTO } from "@/interface/dtos/sale.dto";
import { Event } from "@/interface/types/events";
export interface IOrderPubSub {
    registerListeners(): Promise<void>;
    publishOrderCreated(event: Event<SaleDTO>): Promise<void>;
}