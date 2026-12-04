# commerce-microservices

Système de commerce multi-magasins migré d'un monolithe vers une architecture microservices en **TypeScript**.
Projet individuel réalisé dans le cadre du cours LOG430 (Architecture logicielle) à l'École de technologie supérieure (ÉTS), été 2025.

## Points clés

- **Microservices** : un monolithe (`core`) et une dizaine de services indépendants, chacun avec sa base PostgreSQL, son Dockerfile et sa CI, organisés en couches (domaine, application, infrastructure, interface).
- **Transactions distribuées** : saga de commande (réservation du stock, paiement) avec compensations automatiques en cas d'échec : d'abord orchestrée (branche `labo6`), puis chorégraphiée par événements **NATS**.
- **Event store** dans `core` pour conserver et rejouer les événements, et **CQRS** dans `order-service` (commandes, requêtes et modèle de lecture séparés).
- **Passerelle d'API Kong** : routage, authentification par clé, répartition de charge et métriques.
- **Cache Redis** sur les services les plus sollicités.
- **Observabilité** : métriques Prometheus sur chaque service, tableaux de bord Grafana (dont succès, échecs et latence de la saga) et Logstash.
- **Qualité** : tests unitaires et d'intégration Jest, collections Postman, tests de charge K6, et un pipeline GitHub Actions par service (lint, tests, build et publication de l'image Docker).

## Stack

TypeScript · Node.js · Express · Prisma · PostgreSQL · Redis · NATS · Kong · Docker / Docker Compose · Prometheus · Grafana · Logstash · Jest · K6 · GitHub Actions

## Structure

```text
.
├── core/                  # Monolithe (magasins, utilisateurs, event store, Swagger)
├── services/
│   ├── product-service/
│   ├── stock-service/
│   ├── cart-service/
│   ├── checkout-service/
│   ├── customer-service/
│   ├── sale-service/
│   ├── order-service/     # Saga de commande et CQRS
│   ├── payment-service/
│   ├── notification-service/
│   └── audit-service/
├── docs/                  # ADR, diagrammes PlantUML, rapport
├── docker-compose.yaml    # Infrastructure : Kong, NATS, Prometheus, Grafana, Logstash
├── kong.yaml              # Configuration déclarative de Kong (deck)
└── *-load-test.js         # Scénarios de charge K6
```

Chaque service a son propre README avec ses variables d'environnement et ses commandes.

## Démarrage

Prérequis : Docker, Docker Compose et Node.js 18 ou plus.

```bash
git clone https://github.com/Loceny6/commerce-microservices.git
cd commerce-microservices

# 1. Réseau partagé entre l'infrastructure et les services
docker network create log430-net

# 2. Infrastructure : Kong, NATS, Prometheus, Grafana, Logstash
docker compose up -d

# 3. Chaque service, depuis son dossier (exemple : order-service)
cd services/order-service
docker compose up --build -d
```

| Composant | Adresse |
|---|---|
| Kong (proxy) | http://localhost:8000 |
| Kong (API d'administration) | http://localhost:8001 |
| Prometheus | http://localhost:9090 |
| Grafana (infrastructure) | http://localhost:3000 |

Certains services lancent aussi leur propre instance Grafana (par exemple `order-service` sur http://localhost:3002).

Pour déclencher une saga de commande et simuler les cas d'échec (stock insuffisant, paiement invalide), voir [README-evenementiel.md](README-evenementiel.md).

## Tests

Depuis le dossier d'un service :

```bash
npm run test:unit
npm run test:integration
```

## Évolution du projet

Le projet a évolué progressivement à travers trois
jalons architecturaux :

| Version | Évolution architecturale |
|---|---|
| [v1.0](../../tree/v1.0-api-gateway) | API Gateway, cache Redis, observabilité et tests de charge |
| [v2.0](../../tree/v2.0-saga-orchestration) | Transactions distribuées avec saga orchestrée |
| [v3.0](../../tree/v3.0-event-driven) | Architecture événementielle, NATS, Event Store et CQRS |

La branche `main` contient la version finale du projet.