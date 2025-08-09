# ADR 1 – Choix de la saga orchestrée plutôt qu’une chorégraphie

**STATUS**: Acceptée

## CONTEXT

Dans un environnement micro-services, plusieurs services doivent collaborer pour exécuter une commande client : panier, stock, paiement, vente.
Deux options s’offraient à nous :

1. **Une saga chorégraphiée**, où chaque service publie des événements asynchrones.
2. **Une saga orchestrée**, centralisée dans un orchestrateur unique qui pilote les appels synchrones et gère l’état de la transaction.

## DECISION

Nous avons choisi une **saga orchestrée**, centralisée dans un orchestrateur dédié qui interagit avec les différents services via des appels HTTP et gère l’évolution de l’état de la commande.

## CONSEQUENCE

**Positif :**

-   Centralisation de la logique métier et des transitions.
-   Meilleure observabilité via Prometheus et Grafana.
-   Gestion explicite et fine des erreurs et des compensations.

**Négatif :**

-   Couplage fort entre l’orchestrateur et les autres services.
-   L’orchestrateur devient un point de défaillance potentiel.

## COMPLIANCE

-   Conforme aux recommandations de l’architecture par saga dans les systèmes distribués transactionnels.
-   Compatible avec l’architecture REST synchrone de nos micro-services.
