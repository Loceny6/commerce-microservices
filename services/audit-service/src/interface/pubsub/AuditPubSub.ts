import { nats } from "@/infrastructure/nats/nats";
import { NATS_SUBJECTS, Event } from "../types/events";
import { IAuditPubSubRepository } from "@/domain/repositories/IAuditPubSubRepository";
import { logger } from "@/shared/logger";
import { IAuditRepository } from "@/domain/repositories/IAuditRepository";
import { AuditEvent } from "@/domain/entities/AuditEvent";
import redisClient from "@/infrastructure/redis/redis-client";
import { StoreEventUseCase } from "@/application/usecases/StoreEventUseCase";
import { eventLatency, eventsConsumed } from "@/shared/metrics";

const AUDIT_SUBJECTS = [
    NATS_SUBJECTS.COMMANDE_CONFIRMEE,
    NATS_SUBJECTS.COMMANDE_ECHOUEE
];
export class AuditPubSub implements IAuditPubSubRepository {
    private readonly uc: StoreEventUseCase;
    constructor(private readonly auditRepo: IAuditRepository) {
        this.uc = new StoreEventUseCase(auditRepo);
    }
    subscribeToOrderEvents(): void {
        AUDIT_SUBJECTS.forEach((subject) => {
            nats.subscribe(subject, async (event: Event) => {
                this.registerMetrics(event.timestamp, subject);
                await this.onEventReceived(event);
            });
        });
        logger.info("[AuditService] Audit PubSub registered subscribers for order events");
    }
    async registerSubscribers() {
        this.subscribeToOrderEvents();
    }

    private async saveAuditEvent(event: Event): Promise<void> {
        const auditEvent = new AuditEvent(
            event.id,
            event.aggregateId,
            event.type,
            event.sujet,
            event.success,
            event.service,
            event.timestamp,
            event.reason
        );
        await this.uc.execute(auditEvent);
        logger.info(`Audit event saved for ${event.type} with ID ${event.aggregateId}`);
        logger.info(`Audit event details: ${JSON.stringify(event)}`);
    }

    private async onEventReceived(event: any) {
        const eventKey = `processed:${event.id}`;
        if (await redisClient.exists(eventKey)) {
            logger.info(`Event ${event.id} déjà traité, ignoré.`);
            return;
        }
        try {
            await this.saveAuditEvent(event);
            await redisClient.set(eventKey, "1");
            logger.info(`Audit event saved for event type: ${event.type} with aggregate ID: ${event.aggregateId}`);
            logger.info(`Audit event details: ${JSON.stringify(event)}`);

        } catch (error: any) {
            logger.error(`Erreur lors du traitement de l'événement ${event.id}: ${error.message}`);
        }

    }
    private registerMetrics(eventTime: string, subject: string): void {
        const emittedAt = new Date(eventTime).getTime();
        const consumedAt = Date.now();
        const latencySec = (consumedAt - emittedAt) / 1000;
        eventLatency.observe({ event_type: subject, service: "audit-service" }, latencySec);
        eventsConsumed.inc({ event_type: subject, service: "audit-service" });

    }
}
