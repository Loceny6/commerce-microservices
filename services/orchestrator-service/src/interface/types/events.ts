export interface Event<Payload = any> {
    id: string;
    aggregateId: string;
    type: string;
    sujet: string;
    service: string;
    timestamp: string;
    success?: boolean;
    payload?: Payload;
    reason?: string;
}