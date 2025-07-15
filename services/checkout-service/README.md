# Service de validation – Services de validation commandes clients

Ce projet représente le **service de validation** d’un système de gestion multi-magasins et d'e-commerce, structuré autour de **Prisma**, **Express.js** et **TypeScript**.

---

## Technologies utilisées

- **TypeScript** – Langage principal
- **Express.js** – Serveur web pour les routes API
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
1. Se placer à la racine du service :
```bash
cd services/checkout-service
```
2. Installer les dépendances
````bash
npm install
````
3. Créer un fichier `.env` à partir `.env.example`

## Structure du projet

```text
checkout-service/
├── src/
│   ├── application/            # Cas d’usage (Use Cases)
│   ├── domain/                 # Entités métier et interfaces de dépôt
│   ├── infrastructure/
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
| Endpoint           | Description                  |
|--------------------|------------------------------|
| `/api/v1/checkout` | Endpoints pour la validation |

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

Un pipeline est défini dans [.github/workflows/checkout-service.yaml](../../.github/workflows/checkout-service.yaml), déclenché à chaque push ou pull request sur la branche ``main``
Le pipeline effectue les étapes suivantes :

* Lint du code
* Tests unitaires
* Build de l'image Docker
* Publication automatique sur Docker Hub

Assurez-vous d'avoir configuré vos identifiants Docker Hub dans GitHub secrets:

* `DOCKER_USERNAME`
* `DOCKER_PASSWORD`