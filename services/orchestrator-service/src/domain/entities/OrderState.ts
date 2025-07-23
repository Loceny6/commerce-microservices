export enum OrderState {
    Pending = 'Pending',
    StockReserved = 'StockReserved',
    PaymentProcessed = 'PaymentProcessed',
    Completed = 'Completed',
    Cancelled = 'Cancelled',
    Failed = 'Failed',
}
export const isValidOrderState = (state: string): state is OrderState => {
    return Object.values(OrderState).includes(state as OrderState);
};
export const isTerminalState = (state: OrderState): boolean => {
    return state === OrderState.Completed || state === OrderState.Cancelled || state === OrderState.Failed;
};

