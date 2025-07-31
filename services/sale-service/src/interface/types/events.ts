export const NATS_SUBJECTS = {
    COMMANDE_CREE: "commande.cree",
    COMMANDE_CONFIRMEE: "commande.confirmee",
    COMMANDE_ECHOUEE: "commande.echouee",

    PANIER_VALIDE: "panier.valide",
    PANIER_VALIDATION_ECHOUEE: "panier.validation.echouee",
    PANIER_NETTOYE: "panier.nettoye",
    PANIER_NETTOYAGE_ECHOUE: "panier.nettoyage.echouee",

    PAIEMENT_REUSSI: "paiement.reussi",
    VENTE_PAIEMENT_REUSSI: "vente.paiement.reussi",
    VENTE_PAIEMENT_ECHOUE: "vente.paiement.echoue",
    PAIEMENT_ECHOUE: "paiement.echoue",
    PAIEMENT_REMBOURSE: "paiement.rembourse",
    PAIEMENT_REMBOURSEMENT_ECHOUE: "paiement.remboursement.echouee",

    STOCK_RESERVE: "stock.reserve",
    STOCK_RESERVATION_ECHOUEE: "stock.reservation.echouee",
    STOCK_LIBERE: "stock.libere",
    STOCK_LIBERATION_ECHOUEE: "stock.liberation.echouee",

    COMMANDE_VENTE_ENREGISTREE: "commande.vente.enregistree",
    COMMANDE_VENTE_ENREGISTREMENT_ECHOUEE: "commande.vente.enregistrement.echouee",
    
    VENTE_ENREGISTREE: "vente.enregistree",
    VENTE_ENREGISTREMENT_ECHOUEE: "vente.enregistrement.echouee",
};

export interface Event<Payload = any> {
    aggregateId: string;
    type: string;
    sujet: string;
    success: boolean;
    service: string;
    timestamp: string;
    payload: Payload;
    reason?: string;
}