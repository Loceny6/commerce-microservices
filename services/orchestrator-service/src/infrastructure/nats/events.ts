// Définition des sujets NATS et des types d'événements pour la saga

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


// Types d'événements
export interface CommandeCreeEvent {
    userId: number;
    userType: string;
    items: Array<{
        produitId: string;
        quantite: number;
        prixUnitaire: number;
    }>;
    total: number;
    date: string;
}

export interface StockReserveEvent {
    commandeId: string;
    success: boolean;
    reason?: string;
}

export interface PaiementEffectueEvent {
    commandeId: string;
    success: boolean;
    paiementId?: string;
    reason?: string;
}

export interface VenteCreeeEvent {
    commandeId: string;
    success: boolean;
    venteId?: string;
    reason?: string;
}

export interface CommandeEchoueeEvent {
    commandeId: string;
    reason?: string;
}
export interface StockLiberationEvent {
    commandeId: string;
    success: boolean;
    reason?: string;
}

export interface PanierValideEvent {
    commandeId: string;
    success: boolean;
    reason?: string;
}

export interface PanierNettoyeEvent {
    commandeId: string;
    success: boolean;
    reason?: string;
}


