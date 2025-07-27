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
}

export enum SagaState {
    Pending = 'Pending',
    Completed = 'Completed',
    Cancelled = 'Cancelled',
    Failed = 'Failed',
}
export const isValidOrderState = (state: string): state is SagaState => {
    return Object.values(SagaState).includes(state as SagaState);
};
export const isTerminalState = (state: SagaState): boolean => {
    return state === SagaState.Completed || state === SagaState.Cancelled || state === SagaState.Failed;
};

