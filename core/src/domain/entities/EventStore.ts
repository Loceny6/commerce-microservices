import type { Prisma } from "@prisma/client";

export class EventStore {
    constructor(
        public readonly id: string,
        public readonly aggregateId: string,
        public readonly type: string,
        public readonly subject: string,
        public readonly service: string,
        public readonly success: boolean,
        public readonly timestamp: string = new Date().toISOString(),
        public readonly payload?: Prisma.JsonValue,
        public readonly reason?: string | null) { }
}