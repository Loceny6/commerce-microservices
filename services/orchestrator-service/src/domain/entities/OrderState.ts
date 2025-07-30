export enum SagaStep {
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

export enum SagaState {
    Pending = 'CommandeEnCours',
    Completed = 'CommandeConfirmée',
    Failed = 'CommandeÉchouée',
}
export enum SagaStepStatus {
    PaymentSuccess = 'PaiementRéussi',
    PaymentFailed = 'PaiementÉchoué',
    StockReserved = 'StockRéservé',
    StockReservationFailed = 'StockRéservationÉchouée',
    StockReleased = 'StockLibéré',
    StockReleaseFailed = 'StockLibérationÉchoué',
    SaleRecorded = 'VenteEnregistrée',
    SaleRecordFailed = 'VenteEnregistrementÉchoué',
    CartCleared = 'PanierNettoyé',
    CartClearFailed = 'PanierNettoyageÉchoué',
    OrderConfirmed = 'CommandeConfirmée',
    OrderFailed = 'CommandeÉchouée',
    CartValidationSuccess = 'PanierValidé',
    CartValidationFailed = 'PanierValidationÉchouée',
    PaymentRefunded = 'PaiementRemboursé',
    PaymentRefundFailed = 'PaiementRemboursementÉchoué',
    

}

export enum SagaMachineState {
    Initializing = 'EnCoursDInitialisation',
    ValidatingCart = 'EnCoursDeValidationDuPanier',
    CheckingStock = 'EnCoursDeVérificationDuStock',
    ReservingStock = 'EnCoursDeRéservationDuStock',
    ProcessingPayment = 'EnCoursDeTraitementDuPaiement',
    ReleasingStock = 'EnCoursDeLibérationDuStock',
    RefundingPayment = 'EnCoursDeRemboursementDuPaiement',
    RecordingSale = 'EnCoursDEnregistrementDeLaVente',
    ClearingCart = 'EnCoursDeNettoyageDuPanier',
    CreatingSale = 'EnCoursDeCréationDeLaVente'
}

export const isValidOrderState = (state: string): state is SagaState => {
    return Object.values(SagaState).includes(state as SagaState);
};
export const isTerminalState = (state: SagaState): boolean => {
    return state === SagaState.Completed || state === SagaState.Failed;
};

