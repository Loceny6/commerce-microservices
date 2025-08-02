import { EventStore } from "@/domain/entities/EventStore";
import { IEventStoreRepository } from "@/domain/repositories/IEventStoreRepository";

export class StoreEventUseCase {
    constructor(private readonly auditRepository: IEventStoreRepository) {
    }

    async execute(event: EventStore): Promise<void> {
        // Validate event
        if (!event.aggregateId || !event.type || !event.timestamp) {
            throw new Error("Invalid event data");
        }
        // Save the event using the repository
        await this.auditRepository.saveEvent(event);
    }
}