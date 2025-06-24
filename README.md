# Système de gestion de produits multi-magasins

Ce projet est un système de gestion multi-magasins développé avec :

- **Next.js** : Framework web full-stack pour le rendu des pages
- **Prisma** : ORM pour la base de données
- **TypeScript** comme langage de programmation
- **PostgreSQL** comme base de données relationnelle

Le projet expose également des endpoints API REST via un serveur **Express.js**, séparé du frontend Next.js.

---

## Structure du projet

```text
log430-commerce/
├── .github/                    # Workflows GitHub Actions (CI/CD)
│   └── workflows/
├── backend/
│   ├── controllers/           # Logique métier
│   ├── middlewares/           # Middleware (authentification, erreurs, etc.)
│   ├── routes/                # Définition des routes REST
│   ├── services/              # Services métier (product.service, store.service, etc.)
│   ├── types/                 # Définition des types
│   ├── utils/                 # Fonctions utilitaires
│   ├── server.ts              # Point d’entrée du serveur Express
│   └── Dockerfile             # Image Docker du backend API
├── docs/
│   ├── adr/                   # Décisions d’architecture (ADR)
│   ├── architecture_4plus1/   # Diagrammes UML (4+1)
│   └── swagger/               # Documentation Swagger (OpenAPI)
├── prismaClient/                    # Schéma et migrations Prisma
├── public/                    # Fichiers statiques (images, logos, etc.)
├── src/
│   ├── actions/               # Actions serveur Next.js
│   ├── app/                   # Pages et routes Next.js
│   ├── components/            # Composants réutilisables
│   └── lib/                   # Librairies (Prisma, config Swagger, Redis, etc.)
├── tests/
│   ├── collections/           # Collections Postman
│   ├── api/                   # Tests des endpoints API
│   ├── frontend/              # Tests de logique côté client
│   ├── performance/           # Tests de charge (k6)
│   └── __mocks__/             # Mocks Jest
├── .env                       # Variables d’environnement
├── docker-compose.yml         # Configuration Docker multi-services
├── Dockerfile                 # Image Docker principale
├── docker-entrypoint.sh       # Script de démarrage Docker
├── package.json               # Dépendances et scripts du projet
├── nginx.conf                 # Configuration NGINX (load balancing)
├── tsconfig.json              # Configuration TypeScript
├── jest.config.ts             # Configuration Jest
├── prometheus.yaml            # Configuration de Prometheus
├── postcss.config.mjs         # Configuration Tailwind CSS
└── README.md                  # Ce fichier

```

---

## Modèles de données (Prisma)

L'application repose sur les modèles suivants définis avec Prisma :

| Modèle                 | Description                                                                                          |
|------------------------|------------------------------------------------------------------------------------------------------|
| `HeadOffice`           | Maison mère associé à des magasin et des utilisateurs (employée, gestionnaire).                      |
| `Store`                | Magasin physique associé à des produits, ventes et utilisateurs.                                     |
| `StoreType`            | Enumération : `REGULAR`, `LOGISTICS`.                                                                |                         |
| `User`                 | Représente un utilisateur (employé, responsable, admin maison mère).                                 |
| `UserRole`             | Enumération : `EMPLOYEE`, `MANAGER`.                                                                 |
| `Product`              | Représente un article avec nom, description, prix et catégorie.                                      |
| `Stock`                | Quantité d’un produit dans un magasin.                                                               |
| `Sale`                 | Vente associée à un magasin et un employé, contenant des produits vendus.                            |
| `SaleItem`             | Articles vendus, associés à une vente et un produit.                                                 |
| `Payment`              | Associé à une `Sale`. Contient le montant payé, la devise et la méthode de paiement.                 |
| `PaymentMethod`        | Enumération : `CASH`, `CARD`.                                                                        |
| `Return`               | Retour de vente, associé à une `Sale`, avec une raison et une date.                                  |
| `ReturnedItem`         | Table de jonction entre `Return` et `SaleItem`, indiquant les articles retournés et leurs quantités. |
| `ReplenishmentRequest` | Demande de réapprovisionnement envoyée au centre logistique.                                         |

---

## Pour démarrer le projet
1. Cloner le dépôt :

````bash
git clone https://github.com/Loceny6/log430-commerce.git
````
1. Se placer à la racine:
```bash
cd log430-commerce
```
1. Installer les dépendances
````bash
npm install
````
1. Créer un fichier `.env` à partir `.env.example`
````text
DB_NAME="db_name"
DB_USER="db_username"
DB_PASSWORD="db_password"
DATABASE_URL="postgresql://db_username:db_password@localhost:5432/db_name?schema=public"
API_TOKEN=your_bearer_api_token
````
1. Générer le client prismaClient
```bash
npm run generate
``` 

---

## Fonctionnalités (use cases) disponibles via l'interface web

1. Se connecter à un compte
2. Générer un rapport consolidé des ventes
3. Consulter le stock central et déclencher un réapprovisionnement
4. Visualiser les performances de magasins dans un tableau de bord
5. Mettre à jour les produits depuis la maison mère
6. Approvisionnement un magasin depuis la maison mère


---
## Lancement de l'application (frontend et backend)
Pour lancer tous les services avec Docker Compose :

Démarrer :

```bash
docker compose up --build -d
```
Arrêter :

```bash
docker compose down
```

Les services dans le docker compose sont les suivants :
* `database` : La base de données prosgres pour tout le système
* `app` : L'application NextJs pour le frontend
* `server-1 à 3` : Trois serveurs Express pour le backend. 
* `nginx` : Pour le balancement de charge
* `prometheus` : Pour les collecte des métris
* `grafana` : Pour la visualisation des métriques

> Vous n’êtes pas obligés de lancer les 3 serveurs Express. Ils sont là pour la répartition de charge via NGINX.
Si vous réduisez le nombre de serveurs, pensez à ajuster la configuration de nginx.conf. 

## Documentation  des endpoints

Les endpoints sont décrit dans des fichiers ``.yaml`` dans le dossier [swagger](docs/swagger)

Chaque fichier correspond à un endpoint spécifique et un fichier pour les composants communs comme la pagination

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

Un pipeline est défini dans [.github/workflows/ci_cd.yaml](.github/workflows/ci_cd.yaml), déclenché à chaque push ou pull request sur la branche ``main``
Le pipeline effectue les étapes suivantes :

* Lint du code
* Tests unitaires
* Build de l'image Docker
* Publication automatique sur Docker Hub

Assurez-vous d'avoir configuré vos identifiants Docker Hub dans GitHub secrets:

* `DOCKER_USERNAME`
* `DOCKER_PASSWORD`


#### image des résultats d'exécution du pipeline
  ![alt text](/public/workflow_success_image.png)

