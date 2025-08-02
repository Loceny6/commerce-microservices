import { nats } from "@/infrastructure/nats/nats";
import { NATS_SUBJECTS, Event } from "../types/events";
import { IEventStoreRepository } from "@/domain/repositories/IEventStoreRepository";
import { StoreEventUseCase } from "@/application/usecases/StoreEventUseCase";
import { EventStore } from "@/domain/entities/EventStore";
import { logger } from "@/shared/logger";

export class CorePubSub {
    private readonly uc: StoreEventUseCase;
    constructor(
        private readonly eventStoreRepository: IEventStoreRepository
    ) {
        this.uc = new StoreEventUseCase(eventStoreRepository);
    }

    async registerSubscribers() {
        this.subscribeToEvents();
        logger.info("[CorePubSub] Registered subscribers for core events");
    }
    subscribeToEvents(): void {
        for (const subject of Object.values(NATS_SUBJECTS)) {
            nats.subscribe(subject, (event: Event) => {
                const eventStoreEvent  = new EventStore(
                    crypto.randomUUID(),
                    event.aggregateId,
                    event.type,
                    event.sujet,
                    event.service,
                    event.success,
                    event.timestamp,
                    event.payload,
                    event.reason
                );
                this.uc.execute(eventStoreEvent);
            });
        }
        console.log("[CorePubSub] Registered subscribers for core events");
    }
}