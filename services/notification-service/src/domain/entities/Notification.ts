export class Notification {
    constructor(
        public readonly id: string,
        public readonly userId: string,
        public readonly aggregateId: string,
        public readonly eventType: string,
        public readonly message: string,
        public readonly createdAt: Date = new Date(),
        public readonly read: boolean = false
    ) { }

    markAsRead(): Notification {
        return new Notification(
            this.id,
            this.userId,
            this.aggregateId,
            this.eventType,
            this.message,
            this.createdAt,
            true
        );
    }

    toJSON() {
        return {
            id: this.id,
            userId: this.userId,
            aggregateId: this.aggregateId,
            eventType: this.eventType,
            message: this.message,
            createdAt: this.createdAt.toISOString(),
            read: this.read
        };
    }
}
