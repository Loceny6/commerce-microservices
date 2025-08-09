# Rapport synthétique – Labo 7

**Projet LOG430 – Architecture Événementielle avec Pub/Sub, Event Sourcing, CQRS et Saga Chorégraphiée**

## Scénario métier retenu

Le scénario choisi est celui de la **gestion de commandes e-commerce**.

### Flux du scénario (succès) :

1. Un client passe une commande (`commande.cree`)
2. Le stock est réservé (`stock.reservee`)
3. Le paiement est effectué (`paiement.reussi`)
4. La vente est enregistrée (`vente.enregistree`)
5. La commande est confirmée (`commande.confirmee`)

### Les services impliqués

#### Les producteurs

-   Service de commande (`order-services`) : publie commande.cree, commande.echouee et commande.confirmee
-   Service d'inventaire (`stock-service`) : publie stock.reserve et stock.reservation.echouee
-   Service de paiement (`payment-service`) : publie piement.reussi et paiement.echoue
-   Service de vente (`sale-service`) : vente.enregistree et vente.enregistrement.echoue

#### Les consommateurs

-   les services de notification (`notification-service`) et d'audit (`audit-service`) écouteent sur piement.reussi, paiement.echoue, commande.confirmee et commande.echouee
-   le monolithique (`core`) consomme tous les événements afin de les enregistrement dans le Event Store

---

## Architecture événementielle

### Schéma de l'architecture
![alt text](image-15.png)

### Séparation des responsabilités Command / Query

![img_2.png](img_2.png)

Le diagramme ci-dessus illustre la séparation des responsabilités dans le service /order-service selon le pattern CQRS
(Command Query Responsibility Segregation).

La structure du code respecte les principes DDD et CQRS en distinguant clairement deux types d'opérations :

-   Le Command Side gère les modifications d’état (création ou mise à jour de commandes)
-   Le Query Side est responsable de la lecture optimisée de l’état via des projections

#### Description des composants

**interface/ :**
Contient les points d’entrée du système (contrôleurs HTTP, routes et abonnés au bus NATS)

-   **CommandController** et **QueryController** sont respectivement responsables des commandes et des lectures
-   **CommandRoutes** et **QueryRoutes** acheminent les requêtes vers le controller responsable
-   **OrderPubSub** écoute les événements, les relaie à la projection **OrderReadModelProjection**

**application/ :**

-   **commands/** regroupe les cas d’usage métier (Use Cases) qui déclenchent des actions (ex. CreateOrderUseCase)
-   **queries**/ regroupe les cas d’usage de lecture (ex. GetOrderUseCase, ListOrdersUserCase)

**domain/ :**

-   Décrit les entités (Order) et les interfaces de dépôt métier (ICommandRepository, IReadRepository, IOrderPubSub)
-   Ces interfaces permettent de découpler la logique métier de l’infrastructure

**infrastructure/prisma/ :**

-   Fournit les implémentations concrètes des interfaces de dépôt (PrismaCommandRepository, PrismaReadRepository) en s’appuyant sur Prisma

**Interface/projections/ :**

-   Gère la mise à jour des modèles de lecture (OrderReadModel) à partir des événements métiers

---

## Saga Chorégraphie

### Consommateurs supplémentaires

-   stock-service consomme commande.cree pour réserver le stock et commande.echouee pour le libérer
-   paiement-service consomme stock.reserve pour effectuer un paiement
-   order-service consomme :

    -   paiement.reussi pour publier commande.confirmee
    -   stock.reservation.echouee et paiement.echoue pour publier commande.echouee
    -   également commande.confirmee et commande.echouee pour la projection

> Il n'y pas de producteurs supplémentaires pour le scénario métier choisi

### Projections
La projection se faire au niveau de order-service et ne touche à aucune logique metier

### Diagramme de séquence de la saga

![img_1.png](img_1.png)

En cas d'échec à une étape, la saga applique une **compensation automatique** :

-   Libération du stock
-   Remboursement

---

## Les ADRs – Architectural Decision Records

### ADR 1 – Choix de NATS comme broker Pub/Sub

**STATUS** : Acceptée

#### CONTEXT

Dans notre architecture événementielle, les services communiquent de manière asynchrone en s’échangeant des événements métier (`commande.cree`, `paiement.reussi`, etc.). Nous avions plusieurs options pour implémenter le mécanisme de publication et de consommation d’événements :

1. **Kafka** : robuste, persistant, adapté aux volumes massifs.
2. **RabbitMQ** : orienté file de messages, forte flexibilité dans les échanges.
3. **NATS** : léger, rapide, simple à mettre en œuvre et à maintenir.

#### DECISION

Nous avons choisi **NATS** comme broker Pub/Sub pour sa simplicité de configuration, sa faible empreinte mémoire et sa compatibilité avec un environnement de développement rapide (Docker).
Il offre un débit élevé avec une latence faible, ce qui répond à nos besoins dans un contexte académique et démonstratif.

#### CONSEQUENCE

**Positif** :

-   Mise en place rapide, intégration simple avec Node.js/TypeScript.
-   Latence très faible, adapté aux scénarios temps réel.
-   Support natif du pattern Pub/Sub et de la diffusion d’événements.

**Négatif** :

-   Moins adapté à la rétention longue durée d’événements (comparé à Kafka).
-   Moins de fonctionnalités avancées de gestion de flux.

#### COMPLIANCE

-   Conforme aux recommandations d’architecture événementielle basée sur Pub/Sub.
-   Compatible avec l’utilisation d’un Event Store séparé pour la persistance.

<div style="border-top: 2px dashed #888; margin-top: 10px"></div>

### ADR 2 – Choix d’une saga chorégraphiée plutôt qu’orchestrée

**STATUS** : Acceptée

#### CONTEXT

Dans un environnement micro-services, plusieurs services collaborent pour exécuter une commande client : `order-service`, `stock-service`, `payment-service`, `sale-service`, `notification-service`. Deux approches principales étaient possibles :

1. **Saga orchestrée** : un orchestrateur central gère la séquence des appels et les états.
2. **Saga chorégraphiée** : chaque service réagit aux événements reçus et publie ses propres événements.

#### DECISION

Nous avons choisi **une saga chorégraphiée** afin de réduire le couplage entre services et de favoriser un modèle plus distribué et autonome.
Chaque service est abonné uniquement aux événements pertinents et agit de manière indépendante, ce qui améliore la flexibilité.

#### CONSEQUENCE

**Positif** :

-   Faible couplage entre services.
-   Scalabilité et résilience accrues (pas de point central unique).
-   Plus simple à étendre en ajoutant de nouveaux abonnés aux événements.

**Négatif** :

-   La logique métier est répartie entre plusieurs services, ce qui complique la compréhension globale.
-   La gestion des compensations est distribuée et nécessite une bonne discipline événementielle.

#### COMPLIANCE

-   Conforme aux recommandations d’architecture événementielle basée sur la chorégraphie.
-   Compatible avec le bus d’événements NATS et la persistance des événements dans un Event Store.

---

## Extraits d’événements (succès et compensation)

#### Événement de succès (paiement réussi)

```json
{
    "id": "a65cb5ba-5d50-45d0-ab22-35863b31e4ed",
    "aggregateId": "CMD-1754698414898-1",
    "sujet": "paiement.reussi",
    "type": "PaymentSucced",
    "service": "payment-service",
    "payload": {
        "userId": 1,
        "storeId": 1,
        "userType": "CUSTOMER",
        "items": [{ "productId": 1, "quantity": 1, "unitPrice": 100 }],
        "payment": { "amount": 100, "method": "CARD", "id": 82 },
        "createdAt": "2025-08-09T00:13:34.898Z"
    },
    "timestamp": "2025-08-09T00:13:34.921Z",
    "success": true
}
```

![alt text](image-11.png)

<div style="border-top: 2px dashed #888; margin-top: 10px"></div>

#### Compensation

##### Réservation de stock

```json
{
    "id": "7385dad6-149e-4a9c-8a92-2f32ebf2b4fb",
    "aggregateId": "CMD-1754697561379-1",
    "sujet": "stock.reserve",
    "type": "StockReserved",
    "service": "stock-service",
    "payload": {
        "userId": 1,
        "storeId": 1,
        "userType": "CUSTOMER",
        "items": [{ "productId": 1, "quantity": 1, "unitPrice": 0 }],
        "payment": { "amount": 0, "method": "CARD" },
        "createdAt": "2025-08-08T23:59:21.379Z"
    },
    "timestamp": "2025-08-08T23:59:21.424Z",
    "success": true
}
```

![alt text](image-8.png)

##### Échec de paiement

```json
{
    "id": "2b68ee05-cc62-4621-b23e-5dc1f7447a54",
    "aggregateId": "CMD-1754697561379-1",
    "sujet": "paiement.echoue",
    "type": "PaymentFailed",
    "service": "payment-service",
    "payload": {
        "userId": 1,
        "storeId": 1,
        "userType": "CUSTOMER",
        "items": [{ "productId": 1, "quantity": 1, "unitPrice": 0 }],
        "payment": { "amount": 0, "method": "CARD" },
        "createdAt": "2025-08-08T23:59:21.379Z"
    },
    "timestamp": "2025-08-08T23:59:21.431Z",
    "success": false,
    "reason": "Le montant et la méthode de paiement sont requis"
}
```

![alt text](image-10.png)

##### Libération de stock

```json
{
    "id": "76d77560-3f1b-477f-b47e-fc8800f1995e",
    "aggregateId": "CMD-1754697561379-1",
    "sujet": "stock.libere",
    "type": "StockReleased",
    "service": "stock-service",
    "payload": {
        "userId": 1,
        "storeId": 1,
        "userType": "CUSTOMER",
        "items": [{ "productId": 1, "quantity": 1, "unitPrice": 0 }],
        "payment": { "amount": 0, "method": "CARD" },
        "createdAt": "2025-08-08T23:59:21.379Z"
    },
    "timestamp": "2025-08-08T23:59:21.442Z",
    "success": true
}
```

![alt text](image-9.png)

<div style="border-top: 2px dashed #888; margin-top: 10px"></div>

#### Relecture (à partir de EventStore)

Le path pour la relecture est : `http://localhost:8000/api/v1/events/CMD-1754163350018-1/replay`
on fait la relecture pour l'agrégat `CMD-1754163350018-1`
**Résultat :**

```json
{
    "aggregateId": "CMD-1754584795630-1",
    "state": {
        "id": "CMD-1754584795630-1",
        "status": "confirmed",
        "items": [
            {
                "quantity": 1,
                "productId": 1,
                "unitPrice": 200
            }
        ],
        "total": 200,
        "paymentStatus": "success"
    },
    "eventCount": 5,
    "message": "Aggregate state replayed successfully",
    "timestamp": "2025-08-07T19:00:45.008Z"
}
```

<div style="border-top: 2px dashed #888; margin-top: 10px"></div>

#### Exemple de log structuré d'un événement (création de commande)

```json
{
    "eventId": "4a25f043-5019-435b-aeeb-d1e1d06e24c5",
    "aggregateId": "CMD-1754584795630-1",
    "type": "OrderCreated",
    "sujet": "commande.cree",
    "service": "order-service",
    "success": true,
    "timestamp": "2025-08-07T16:39:55.630Z",
    "payload": {
        "userId": 1,
        "storeId": 1,
        "userType": "CUSTOMER",
        "items": [
            {
                "productId": 1,
                "quantity": 1,
                "unitPrice": 200
            }
        ],
        "payment": {
            "amount": 200,
            "method": "CARD"
        },
        "createdAt": "2025-08-07T16:39:55.630Z"
    }
}
```

---

## Capture d'écrans grafana

#### latence des événements
![alt text](image-12.png)


#### nombre d'événments total émits et consommés

![alt text](image-2.png)

#### Latence de la saga (commande créée à commande confirmée)

![alt text](image-3.png)

### Compteurs de succès et d'échec de la saga
![alt text](image-13.png)