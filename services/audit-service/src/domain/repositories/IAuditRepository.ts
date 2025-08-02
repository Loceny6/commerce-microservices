import { AuditEvent } from "../entities/AuditEvent";
export interface IAuditRepository {
    save(event: AuditEvent): Promise<AuditEvent>;
    findById(eventId: number): Promise<AuditEvent | null>;
    findByAggregateId(aggregateId: string): Promise<AuditEvent[]>;
    findByType(type: string): Promise<AuditEvent[]>;
    getAll(size: number, skip: number): Promise<AuditEvent[]>;
}