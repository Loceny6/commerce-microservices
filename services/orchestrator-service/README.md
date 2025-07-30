# Orchestrator Saga Service

Ce service implémente le pattern Saga pour l'orchestration des commandes dans une architecture microservices. Il gère la coordination des étapes métier (validation du panier, réservation du stock, paiement, création de la vente, etc.) et assure la résilience via des compensations en cas d'échec.

## Fonctionnalités principales

-   Orchestration des commandes clients via le pattern Saga
-   Gestion des étapes :
    -   Validation du panier
    -   Réservation du stock
    -   Paiement
    -   Création de la vente
    -   Nettoyage du panier
-   Compensation automatique en cas d'échec (remboursement, libération du stock)
-   Exposition de métriques Prometheus pour l'observabilité (succès/échecs par étape, taux global, durée, etc.)
-   Journalisation détaillée (logs structurés)

## Prérequis

-   Node.js >= 18
-   Docker & Docker Compose
-   Accès à une base PostgreSQL (provisionnée automatiquement via Docker)
-   Accès à Redis (provisionné automatiquement via Docker)
-   Avoir lancer les services suivants : `sale-service`, `stock-service`,` payment-service`, `sale-service` et `core`
-   Avoir lancé kong (à partir de la racine du projet)

## Pour démarrer le projet

1. Cloner le dépôt :

```bash
git clone https://github.com/Loceny6/log430-partie2.git
```

1. Se placer à la racine du service :

```bash
cd services/orchestrator-service-service
```

2. Installer les dépendances

```bash
npm install
```

3. Créer un fichier `.env` à partir `.env.example`, ensuite générer le client prismaClient

```bash
npm run generate
```

## Variables d'environnement

-   `DB_NAME`, `DB_USER`, `DB_PASSWORD` : configuration PostgreSQL
-   `API_TOKEN`, `BASE_URL`, `KONG_API_KEY` : configuration API et sécurité
-   `SALE_SERVICE_TOKEN`, `STOCK_SERVICE_TOKEN`, `PAYMENT_SERVICE_TOKEN`, `CART_SERVICE_TOKEN` : tokens d'accès aux autres microservices

## Dépendances principales

-   Express.js
-   Prisma ORM
-   prom-client (Prometheus)
-   pino (logger)
-   Jest (tests)

Pour toute question, ouvrez une issue ou contactez l'équipe pédagogique.

## Structure du projet

```text
orchestrator-service-service/
├── prisma/                     # Schéma Prisma et client généré
│   └── schema.prisma
├── src/
│   ├── application/            # Cas d’usage (Use Cases)
│   ├── domain/                 # Entités métier et interfaces de dépôt
│   ├── infrastructure/
│   │   ├── prisma/             # Repositories Prisma
│   │   ├── redis/              # Client Redis
│   │   └── http/               # Clients API vers autres services
│   ├── interface/
│   │   ├── controllers/        # Contrôleurs Express
│   │   ├── routes/             # Définition des routes REST
│   │   └── middlewares/        # Middlewares d’auth, erreurs, etc.
│   ├── shared/                 # Utilitaires communs (logger, etc.)
│   ├── app.ts                  # Initialisation de l'app Express
│   └── index.ts                # Point d’entrée
├── tests/                      # Tests unitaires, d’intégration et de performance
│   ├── unit/
│   ├── integration/
│   └── performance/
├── .env                       # Variables d’environnement
├── docker-compose.yml         # Services Docker
└── README.md                  # Ce fichier
```

---

## Routes disponibles

| Endpoint            | Description           |
| ------------------- | --------------------- |
| `/api/v1/checkoout` | Endpoints lié au saga |

> Tous les endpoints doivent inclure un header d’authentification :
> Authorization: Bearer <API_TOKEN> et apikey : <KONG_API_KEY>

> Voir tous les détails dans la [documentation Swagger](./docs/swagger/)

---

## Lancement avec Docker Compose

Pour démarrer tous les services définis dans le docker-compose.yml :

```bash
docker compose up --build -d
```

> Le service sera accessible sur le port `5002`.
> Cependant vous devez passer par kong pour les appels API

Arrêt :

```bash
docker compose down
```

---

## Observabilité

-   **Prometheus** : http://localhost:9092
-   **Grafana** : http://localhost:3002 (admin/admin)
-   Tableaux de bord fournis pour :
    -   Taux de succès par étape
    -   Succès/Échec par étape
    -   Taux de succès de la saga
    -   Durée moyennes des sagas
    -   Durée moyenne de completion des sagas
    -   État de la saga

---

## Tests

### Lancer les tests unitaires et d'intégration :

-   Lancer les tests unitaires

```bash
npm run test:unit
```

-   Lancer les tests d'intégrations

```bash
npm run test:integration
```

### Tests API

Les tests peuvent être réalisés avec **Postman** ou via **Swagger**.

> Des tests unitaires sont également réalisés pour les endpoints à l’aide de `Jest` et `supertest`

---


## Simulation des cas d’échec

Pour tester la résilience de la saga, vous pouvez simuler différents scénarios d’échec :

-   **Échec de validation du panier** : envoyez une commande avec un panier vide ou inexistant.
-   **Échec de réservation du stock** : modifiez la quantité d’un produit pour dépasser le stock disponible, ou arrêtez temporairement le service `stock-service`.
-   **Échec de paiement** : modifiez le token `PAYMENT_SERVICE_TOKEN` pour qu’il soit invalide, ou arrêtez le service `payment-service`.
-   **Échec de création de vente** : arrêtez le service `sale-service` ou injectez une erreur dans le payload.


Chaque échec déclenchera automatiquement les compensations prévues (remboursement, libération du stock, etc.), visibles dans les logs et les métriques Prometheus.

### Exemple de requête API pour déclencher une saga

```bash
curl -X POST \
  http://localhost:8000/api/v1/checkout \
  -H "Authorization: Bearer <API_TOKEN>" \
  -H "apikey: <KONG_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{ "customerId": 1 }'
```

Remplacez `<API_TOKEN>` et `<KONG_API_KEY>` par vos valeurs.

Consultez les logs et Grafana pour observer le comportement de la saga en cas de succès ou d’échec.

---

## Analyse de code avec ESLint

ESLint est intégré via Next.js. Pour analyser :

```bash
npm run lint
```

---

## Intégration et déploiement continu (CI/CD)

Un pipeline est défini dans [.github/workflows/saga-service.yaml](../../.github/workflows/saga-service.yaml), déclenché à chaque push ou pull request sur la branche `main`
Le pipeline effectue les étapes suivantes :

-   Lint du code
-   Tests unitaires
-   Build de l'image Docker
-   Publication automatique sur Docker Hub

Assurez-vous d'avoir configuré vos identifiants Docker Hub dans GitHub secrets:

-   `DOCKER_USERNAME`
-   `DOCKER_PASSWORD`
