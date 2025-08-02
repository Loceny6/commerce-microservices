export class AuditEvent {
    constructor(
        public readonly id: string | null,
        public readonly aggregateId: string,
        public readonly type: string,
        public readonly sujet: string,
        public readonly success: boolean,
        public readonly service: string,
        public readonly timestamp: string = new Date().toISOString(),
        public readonly reason?: string | null ,
    ) { }

}