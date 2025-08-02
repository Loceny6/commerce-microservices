import { AuditEvent } from '@/domain/entities/AuditEvent';
import { IAuditRepository } from '@/domain/repositories/IAuditRepository';
import { prisma } from './prisma-client';

export class PrismaAuditRepository implements IAuditRepository {
    findById(eventId: number): Promise<AuditEvent | null> {
        throw new Error('Method not implemented.');
    }
    findByAggregateId(aggregateId: string): Promise<AuditEvent[]> {
        throw new Error('Method not implemented.');
    }
    findByType(type: string): Promise<AuditEvent[]> {
        throw new Error('Method not implemented.');
    }
    async getAll(take: number, skip: number): Promise<AuditEvent[]> {
        const auditEvents = await prisma.auditLog.findMany({
            take,
            skip,
            orderBy: { timestamp: 'desc' },
        });
        return auditEvents.map(event => new AuditEvent(
            event.eventId,
            event.aggregateId,
            event.type,
            event.sujet,
            event.success,
            event.service,
            event.timestamp,
            event.reason
        ));
    }
    async save(event: AuditEvent): Promise<AuditEvent> {
        const auditEvent = await prisma.auditLog.create({
            data: {
                eventId: event.id!,
                aggregateId: event.aggregateId,
                type: event.type,
                sujet: event.sujet,
                success: event.success,
                service: event.service,
                timestamp: event.timestamp,
                reason: event.reason,
            },
        });
        return new AuditEvent(
            auditEvent.eventId,
            auditEvent.aggregateId,
            auditEvent.type,
            auditEvent.sujet,
            auditEvent.success,
            auditEvent.service,
            auditEvent.timestamp,
            auditEvent.reason
        );
    }
}