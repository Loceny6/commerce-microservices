# Backend – Système de gestion de produits multi-magasins (LOG430)

Ce projet représente le **backend** d’un système de gestion multi-magasins. Il est conçu selon les principes de **Domain-Driven Design (DDD)** et implémente des API REST.

### Technologies principales

- **Express.js** : Framework minimaliste pour les API REST
- **Prisma** : ORM pour la base de données PostgreSQL
- **TypeScript** : Langage principal avec typage statique
- **PostgreSQL** : Base de données relationnelle
- **Docker Compose** : Orchestration multi-services
- **Prometheus + Grafana** : Monitoring & visualisation
- **Jest + Supertest** : Tests unitaires et d’intégration

---

## Architecture DDD

Le projet est organisé en quatre couches, inspirées du DDD :

| Couche            | Description                                                               |
|-------------------|---------------------------------------------------------------------------|
| `domain/`         | Contient les entités métier, les interfaces des cas d’usage et les règles |
| `application/`    | Implémente les cas d’usage (use cases), services métier                   |
| `infrastructure/` | Accès aux bases de données, Redis, etc.                                   |
| `interface/`      | Contrôleurs HTTP, configuration Express, Swagger, etc.                    |

---

## Structure du projet

```text
log430-partie2/
├── .github/                    # Workflows GitHub Actions (CI/CD)
│   └── workflows/
├── docs/
│   ├── adr/                   # Décisions d’architecture (ADR)
│   ├── architecture_4plus1/   # Diagrammes UML (4+1)
│   ├── images/                # Illustrations (ex : pipelines CI)
│   └── swagger/               # Documentation OpenAPI
├── prisma/                    # Schéma Prisma et migrations
├── src/
│   ├── application/           # Cas d’usage (Use Cases)
│   ├── domain/                # Entités métier, interfaces, enums
│   ├── infrastructure/        # Repositories, services techniques
│   └── interface/             # Routes, contrôleurs, middlewares
├── tests/
│   ├── collections/           # Collections Postman
│   ├── integration/           # Tests d'intégration API
│   ├── performance/           # Tests de charge avec k6
│   ├── unit/                  # Tests unitaires
│   └── __mocks__/             # Mocks Jest
├── .env                       # Variables d’environnement
├── docker-compose.yml         # Déploiement multi-services
├── nginx.conf                 # Load balancing Express
├── prometheus.yaml            # Configuration Prometheus
├── tsconfig.json              # Configuration TypeScript
├── jest.config.ts             # Configuration Jest
└── README.md                  # Ce fichier
```

---

## Modèles de données (Prisma)

L'application repose sur les modèles suivants :

| Modèle                 | Description                                                                                          |
|------------------------|------------------------------------------------------------------------------------------------------|
| `HeadOffice`           | Maison mère regroupant des magasins et des utilisateurs                                              |
| `Store`                | Magasin physique : produits, ventes, utilisateurs                                                    |
| `StoreType`            | Enumération : `REGULAR`, `LOGISTICS`                                                                 |
| `User`                 | Utilisateur (employé, gestionnaire, ou admin maison mère)                                            |
| `UserRole`             | Enumération : `EMPLOYEE`, `MANAGER`                                                                  |
| `Product`              | Article : nom, description, prix, catégorie                                                          |
| `Customer`                | Quantité d’un produit dans un magasin donné                                                          |
| `Sale`                 | Vente avec produits, magasin, utilisateur                                                            |
| `SaleItem`             | Article vendu (produit + quantité)                                                                   |
| `Payment`              | Paiement lié à une vente                                                                             |
| `PaymentMethod`        | Enumération : `CASH`, `CARD`                                                                         |
| `Return`               | Retour d’une vente, avec raison                                                                      |
| `ReturnedItem`         | Association entre retour et article retourné                                                         |
| `ReplenishmentRequest` | Demande de réapprovisionnement envoyée au centre logistique                                          |

---

## Démarrer le projet

1. Cloner le dépôt :
```bash
git clone https://github.com/Loceny6/log430-parti2.git
cd log430-partie2
```

2. Installer les dépendances :
```bash
npm install
```

3. Créer un fichier `.env` à partir de `.env.example` :
```env
DATABASE_URL="postgresql://db_username:db_password@localhost:5432/db_name?schema=public"
API_TOKEN=your_bearer_api_token
```

4. Générer le client Prisma :
```bash
npm run generate
```

---

## Lancement avec Docker Compose

### Démarrer tous les services :
```bash
docker compose up --build -d
```

### Arrêter :
```bash
docker compose down
```

**Services inclus :**
- `database` : PostgreSQL
- `server-1 à 3` : Instances Express backend
- `nginx` : Load balancer
- `prometheus` : Collecte des métriques
- `grafana` : Visualisation des métriques

> Vous pouvez démarrer 1 ou 3 serveurs Express selon vos besoins. Adapter `nginx.conf` si nécessaire.

---

## Documentation des endpoints

La documentation API REST se trouve dans [`docs/swagger`](docs/swagger).

- Chaque fichier `.yaml` représente un endpoint
- Un fichier contient les composants communs (pagination, erreurs, etc.)
- Accès Swagger : [http://localhost:5001/api/docs](http://localhost:5001/api/docs)

---

## Tests

### Tests unitaires et d’intégration

1. Lancer une base PostgreSQL de test :
```bash
docker run --name server-test -e POSTGRES_USER=test_user -e POSTGRES_PASSWORD=test_pass -e POSTGRES_DB=testdb -p 5433:5432 -d postgres:15
```

2. Remplir les données de test :
```bash
npm run seed:test
```

3. Lancer les tests :
```bash
npm test
```

---

### Tests d’API

Tests disponibles avec **Postman** ou directement via Swagger UI :

> [http://localhost:5001/api/docs](http://localhost:5001/api/docs)

---

### Tests de charge (k6)

1. Installer [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/)
2. Exécuter :
```bash
k6 run tests/performance/load-test.js
```

---

## Analyse statique avec ESLint

Lancer l’analyse de code :
```bash
npm run lint
```

---

## CI/CD – Intégration et déploiement continu

Défini dans [`ci_cd.yaml`](.github/workflows/ci_cd.yaml), exécuté à chaque push/pull sur `main`.

**Étapes du pipeline** :
- Analyse ESLint
- Tests
- Build d’image Docker
- Publication sur Docker Hub

Secrets GitHub requis :
- `DOCKER_USERNAME`
- `DOCKER_PASSWORD`

### Exemple de succès du pipeline

![Pipeline succès](/docs/images/workflow_success_image.png)