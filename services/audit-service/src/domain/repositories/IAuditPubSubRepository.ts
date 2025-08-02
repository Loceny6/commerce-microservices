import { Event } from "@/interface/types/events";
export interface IAuditPubSubRepository {
    subscribeToOrderEvents(event: Event): void;
}
