export interface Event<Payload = any> {
    aggregateId: string;
    type: string;
    sujet: string;
    service: string;
    timestamp: string;
    success?: boolean;
    payload?: Payload;
    reason?: string;
}