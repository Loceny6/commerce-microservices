export const NATS_SUBJECTS = {
    COMMANDE_CREE: "commande.cree",
    COMMANDE_CONFIRMEE: "commande.confirmee",
    COMMANDE_ECHOUEE: "commande.echouee",

    PANIER_VALIDE: "panier.valide",
    PANIER_VALIDATION_ECHOUEE: "panier.validation.echouee",
    PANIER_NETTOYE: "panier.nettoye",
    PANIER_NETTOYAGE_ECHOUE: "panier.nettoyage.echouee",

    PAIEMENT_REUSSI: "paiement.reussi",
    PAIEMENT_ECHOUE: "paiement.echoue",
    PAIEMENT_REMBOURSE: "paiement.rembourse",
    PAIEMENT_REMBOURSEMENT_ECHOUE: "paiement.remboursement.echouee",

    STOCK_RESERVE: "stock.reserve",
    STOCK_RESERVATION_ECHOUEE: "stock.reservation.echouee",
    STOCK_LIBERE: "stock.libere",
    STOCK_LIBERATION_ECHOUEE: "stock.liberation.echouee",

    VENTE_ENREGISTREE: "vente.enregistree",
    VENTE_ENREGISTREMENT_ECHOUEE: "vente.enregistrement.echouee",
};

export interface Event<Payload = unknown> {
    id: string;
    aggregateId: string;
    type: string;
    sujet: string;
    success: boolean;
    service: string;
    timestamp: string;
    payload: Payload;
    reason?: string;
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

export type AggregateState =
    | OrderState
    | StockState
    | PaymentState
    | SaleState;

export type OrderState = {
    id: string;
    status: string;
    items: unknown[];
    total: number;
    stockStatus?: string;
    paymentStatus?: string;
};

export type StockState = {
    productId: string;
    reserved: boolean;
    quantity?: number;
};

export type PaymentState = {
    id: string;
    status: string;
    amount: number;
};

export type SaleState = {
    id: string;
    status: string;
    amount: number;
};
