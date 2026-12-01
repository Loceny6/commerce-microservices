import { EventStore } from "../entities/EventStore";

export interface IEventStoreRepository {
    saveEvent(event: EventStore): Promise<void>;
    getEventByAggregateId(aggregateId: string): Promise<EventStore[]>;
    getEventByType(type: string): Promise<EventStore[]>;
    getEventBySubject(subject: string): Promise<EventStore[]>;
}