import { nats } from "@/infrastructure/nats/nats";
import { NATS_SUBJECTS, Event } from "../types/events";
import { IAuditPubSubRepository } from "@/domain/repositories/IAuditPubSubRepository";
import { logger } from "@/shared/logger";
import { IAuditRepository } from "@/domain/repositories/IAuditRepository";
import { AuditEvent } from "@/domain/entities/AuditEvent";

const AUDIT_SUBJECTS = [
    NATS_SUBJECTS.COMMANDE_CONFIRMEE,
    NATS_SUBJECTS.COMMANDE_ECHOUEE
];
export class AuditPubSub implements IAuditPubSubRepository {
    constructor(private readonly auditRepo: IAuditRepository) { }
    subscribeToOrderEvents(): void {
        AUDIT_SUBJECTS.forEach((subject) => {
            nats.subscribe(subject, async (event: Event) => {
                try {
                    const auditEvent = new AuditEvent(
                        crypto.randomUUID(),
                        event.aggregateId,
                        event.type,
                        event.sujet,
                        event.success,
                        event.service,
                        event.timestamp,
                        event.reason
                    );
                    await this.auditRepo.save(auditEvent);
                    logger.info(`Audit event saved for ${event.type} with ID ${event.aggregateId}`);
                } catch (error: any) {
                    logger.error(`Failed to save audit event for ${event.type}: ${error.message}`);
                }
            });
        });
        logger.info("[AuditService] Audit PubSub registered subscribers for order events");
    }
    async registerSubscribers() {
        this.subscribeToOrderEvents();
    }







}
