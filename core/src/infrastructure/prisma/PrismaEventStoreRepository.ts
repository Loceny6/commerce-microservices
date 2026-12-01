import { Prisma } from "@prisma/client";
import { EventStore } from "@/domain/entities/EventStore";
import { IEventStoreRepository } from "@/domain/repositories/IEventStoreRepository";
import { prisma } from "@/infrastructure/prisma/prisma-client";
export class PrismaEventStoreRepository implements IEventStoreRepository {

    async getEventByAggregateId(aggregateId: string): Promise<EventStore[]> {
        const events = await prisma.eventStore.findMany({
            where: { aggregateId },
        });
        return events.map(event => new EventStore(
            event.eventId,
            event.aggregateId,
            event.type,
            event.sujet,
            event.service,
            event.success,
            event.timestamp,
            event.payload,
            event.reason
        ));
    }
    async getEventByType(type: string): Promise<EventStore[]> {
        const events = await prisma.eventStore.findMany({
            where: { type },
        });
        return events.map(event => new EventStore(
            event.eventId,
            event.aggregateId,
            event.type,
            event.sujet,
            event.service,
            event.success,
            event.timestamp,
            event.payload,
            event.reason
        ));
    }
    async getEventBySubject(sujet: string): Promise<EventStore[]> {
        const events = await prisma.eventStore.findMany({
            where: { sujet },
        });
        return events.map(event => new EventStore(
            event.eventId,
            event.aggregateId,
            event.type,
            event.sujet,
            event.service,
            event.success,
            event.timestamp,
            event.payload,
            event.reason
        ));
    }

    async saveEvent(event: EventStore): Promise<void> {
        await prisma.eventStore.create({
            data: {
                eventId: event.id,
                aggregateId: event.aggregateId,
                type: event.type,
                sujet: event.subject,
                service: event.service,
                success: event.success,
                timestamp: event.timestamp,
                payload: event.payload === null ? Prisma.JsonNull : event.payload,
                reason: event.reason
            },
        });
    }

}