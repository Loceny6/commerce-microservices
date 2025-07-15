# Système Core – Services métier centralisés

Ce projet représente le **noyau métier** d’un système de gestion multi-magasins et d'e-commerce, structuré autour de **Prisma**, **Express.js** et **TypeScript**.

Il expose des **endpoints RESTful** pour gérer les entités clés : ventes, utilisateurs, rapport etc.

---

## Technologies utilisées

- **TypeScript** – Langage principal
- **Express.js** – Serveur web pour les routes API
- **Prisma** – ORM pour l’accès à la base de données
- **PostgreSQL** – Base de données relationnelle
- **Redis** – Caching (optionnel)
- **Pino** – Pour la gestion des logs
- **Prometheus** – Pour la collecte des métriques
- **grafana** – Pour la collecte des métriques
- **Docker Compose** – Orchestration des services
- **Jest + Supertest** – Tests unitaires et d’intégration

---

## Pour démarrer le projet
1. Cloner le dépôt :

````bash
git clone https://github.com/Loceny6/log430-partie2.git
````
1. Se placer à la racine du core :
```bash
cd core
```
2. Installer les dépendances
````bash
npm install
````
3. Créer un fichier `.env` à partir `.env.example`, ensuite générer le client prismaClient
```bash
npm run generate
```

## Structure du projet

```text
core/
├── prisma/                     # Schéma Prisma et client généré
│   └── schema.prisma
├── src/
│   ├── application/            # Cas d’usage (Use Cases)
│   ├── domain/                 # Entités métier et interfaces de dépôt
│   ├── infrastructure/
│   │   ├── prisma/             # Repositories Prisma
│   │   ├── redis/              # Client Redis (si utilisé)
│   │   └── http/               # Clients API vers autres services
│   ├── interface/
│   │   ├── controllers/        # Contrôleurs Express
│   │   ├── routes/             # Définition des routes REST
│   │   └── middlewares/       # Middlewares d’auth, erreurs, etc.
│   ├── shared/                 # Utilitaires communs (logger, etc.)
│   ├── app.ts                  # Initialisation de l'app Express
│   └── index.ts                # Point d’entrée
├── tests/                      # Tests unitaires et d’intégration
│   ├── unit/
│   ├── integration/
│   └── performance/
├── .env.example                # Variables d’environnement
├── docker-compose.yml         # Services Docker
└── README.md                  # Ce fichier
```

---

## Modèles de données (Prisma)

L'application repose sur les modèles suivants définis avec Prisma :

| Modèle                 | Description                                                                     |
|------------------------|---------------------------------------------------------------------------------|
| `HeadOffice`           | Maison mère associé à des magasin et des utilisateurs (employée, gestionnaire). |
| `Store`                | Magasin physique associé à des produits, ventes et utilisateurs.                |
| `StoreType`            | Enumération : `REGULAR`, `LOGISTICS`.                                           |                         |
| `User`                 | Représente un utilisateur (employé, responsable, admin maison mère).            |
| `UserRole`             | Enumération : `EMPLOYEE`, `MANAGER`, `CUSTOMER`                                 |
| `ReplenishmentRequest` | Demande de réapprovisionnement envoyée au centre logistique.                    |

---

## Routes disponibles
| Endpoint                            | Description                                |
|-------------------------------------|--------------------------------------------|
| `/api/v1/stores`                    | Endpoints lié au magasin                   |
| `/api/v1/users`                     | Endpoint pour la gestion des utilisateurs  |
| `/api/v1/report`                    | Endpoint pour générer les rapports         |

> Tous les endpoints doivent inclure un header d’authentification :
Authorization: Bearer <API_TOKEN> et apikey : <KONG_API_KEY>

> 
Voir tous les détails dans la [documentation Swagger](./docs/swagger/)

---
## Lancement avec Docker Compose
Pour démarrer tous les services définis dans le docker-compose.yml :
````bash
docker compose up --build -d
````
Arrêt :
````bash
docker compose down
````

---
## Tests

### Tests unitaires (Jest)
Les tests valident les services métier avec Jest.
```bash
npm test
```
### Tests API
Les tests peuvent être réalisés avec **Postman** ou via **Swagger**.
> Des tests unitaires sont également réalisés pour les endpoints à l’aide de  `Jest` et `supertest`

### Les tests de charges
Installer (si ce n'est pas encore faire) [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) puis exécuter :
```bash
k6 run tests/perfermance/load-test.js
```
---
## Analyse de code avec ESLint

ESLint est intégré via Next.js. Pour analyser :
```bash
npm run lint
```
---

## Intégration et déploiement continu (CI/CD)

Un pipeline est défini dans [.github/workflows/core.yaml](../.github/workflows/core.yaml), déclenché à chaque push ou pull request sur la branche ``main``
Le pipeline effectue les étapes suivantes :

* Lint du code
* Tests unitaires
* Build de l'image Docker
* Publication automatique sur Docker Hub

Assurez-vous d'avoir configuré vos identifiants Docker Hub dans GitHub secrets:

* `DOCKER_USERNAME`
* `DOCKER_PASSWORD`