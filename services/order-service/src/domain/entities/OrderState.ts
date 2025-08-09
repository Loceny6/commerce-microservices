export enum OrderStep {
    Initialize = "Initialisation de la commande",
    ValidateCart = "Validation du panier",
    CheckStock = "Vérification du stock",
    ReserveStock = "Réservation du stock",
    ProcessPayment = "Traitement du paiement",
    ReleaseStock = "Libération du stock",
    RefundPayment = "Remboursement du paiement",
    RecordSale = "Enregistrement de la vente",
    ClearCart = "Nettoyage du panier",
    ConfirmOrder = "Confirmation de la commande",
    CreateSale = "Création de la vente",


}

export enum OrderState {
    Pending = 'CommandeEnCours',
    Completed = 'CommandeConfirmée',
    Failed = 'CommandeÉchouée',
}
export enum EventType {
    OrderCreated = 'OrderCreated',
    PaymentSuccess = 'PaymentSuccess',
    PaymentFailed = 'PaymentFailed',
    StockReserved = 'StockReserved',
    StockReservationFailed = 'StockReservationFailed',
    StockReleased = 'StockReleased',
    StockReleaseFailed = 'StockReleaseFailed',
    SaleRecorded = 'SaleRecorded',
    SaleRecordFailed = 'SaleRecordFailed',
    CartCleared = 'CartCleared',
    CartClearFailed = 'CartClearFailed',
    OrderConfirmed = 'OrderConfirmed',
    OrderFailed = 'OrderFailed',
    CartValidated = 'CartValidated',
    CartValidationFailed = 'CartValidationFailed',
    PaymentRefunded = 'PaymentRefunded',
    PaymentRefundFailed = 'PaymentRefundFailed',
}

export enum OrderMachineState {
    Initializing = 'Initializing',
    ValidatingCart = 'ValidatingCart',
    CheckingStock = 'CheckingStock',
    ReservingStock = 'ReservingStock',
    ProcessingPayment = 'ProcessingPayment',
    ReleasingStock = 'ReleasingStock',
    RefundingPayment = 'RefundingPayment',
    RecordingSale = 'RecordingSale',
    ClearingCart = 'ClearingCart',
    CreatingSale = 'CreatingSale'
}

export const isValidOrderState = (state: string): state is OrderState => {
    return Object.values(OrderState).includes(state as OrderState);
};
export const isTerminalState = (state: OrderState): boolean => {
    return state === OrderState.Completed || state === OrderState.Failed;
};

