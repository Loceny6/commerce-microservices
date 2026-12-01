import { nats } from "@/infrastructure/nats/nats";
import { NATS_SUBJECTS, Event } from "../types/events";
import { IEventStoreRepository } from "@/domain/repositories/IEventStoreRepository";
import { StoreEventUseCase } from "@/application/usecases/StoreEventUseCase";
import { EventStore } from "@/domain/entities/EventStore";
import { logger } from "@/shared/logger";
import { eventLatency, eventsConsumed } from "@/shared/metrics";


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
            nats.subscribe(subject, (event: Event<EventStore["payload"]>) => {
                this.registerMetrics(event.timestamp, subject);
                const eventStoreEvent  = new EventStore(
                    event.id,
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
                logger.info(event);
            });
        }
        logger.info("[CorePubSub] Registered subscribers for core events");
    }
        private registerMetrics(eventTime: string, subject: string): void {
        const emittedAt = new Date(eventTime).getTime();
        const consumedAt = Date.now();
        const latencySec = (consumedAt - emittedAt) / 1000;
        eventLatency.observe({ event_type: subject, service: "core-service:event-store" }, latencySec);
        eventsConsumed.inc({ event_type: subject, service: "core-service:event-store" });
        logger.info(`Event processed: ${subject}, latency: ${latencySec} seconds`);
        logger.info(`Metrics updated for event: ${subject}`);

    }
}