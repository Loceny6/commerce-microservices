export interface IPaymentPubSub {
    publishPaymentSucceeded(data: any): Promise<void>;
    publishPaymentFailed(data: any): Promise<void>;
    subscribeToStockReservedEvents(event: any): void;
    subscribeToOrderFailureEvents(event: any): void;
}
