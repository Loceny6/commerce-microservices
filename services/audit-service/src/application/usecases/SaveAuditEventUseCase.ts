import { AuditEvent } from '@/domain/entities/AuditEvent';
import { IAuditRepository } from '@/domain/repositories/IAuditRepository';
export class SauveAuditEventtUseCase {
    constructor(private readonly repo: IAuditRepository) { }
    async execute(event: AuditEvent): Promise<AuditEvent> {
        if (!event.aggregateId || !event.type || !event.sujet || !event.success || !event.service || !event.timestamp) {
            throw new Error("Invalid audit event data");
        }
        return this.repo.save(event);
    }
}