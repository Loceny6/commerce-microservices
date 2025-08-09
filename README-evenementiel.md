# Service Événementiel – Labo 7

## 1. Instructions de déploiement

## Prérequis

-   Node.js >= 18
-   Docker & Docker Compose
-   Accès à une base PostgreSQL (provisionnée automatiquement via Docker)
-   Accès à Redis (provisionné automatiquement via Docker)
-   Avoir lancer les services suivants : `sale-service`, `stock-service`,` payment-service`, `sale-service` et `core`
-   Avoir lancé kong et NATS (à partir de la racine du projet) à l'aide de docker-compose

## Pour démarrer le projet

1. Cloner le dépôt :

```bash
git clone https://github.com/Loceny6/log430-partie2.git
```

## Variables d'environnement

-   `DB_NAME`, `DB_USER`, `DB_PASSWORD` : configuration PostgreSQL
-   `API_TOKEN` : configuration API et sécurité

### Lancement d’un service seul (exemple : order-service)

```bash
cd services/order-service
npm install
npm run prisma:generate

```

## Lancement avec Docker Compose

Pour démarrer tous les services définis dans le docker-compose.yml :

à la racine pour démarrer kong et nats et dans un dossier de service pour lancer les composants du services

```bash
docker compose up --build -d
```

Arrêt :

```bash
docker compose down
```

## Observabilité

-   **Prometheus** : http://localhost:9090
-   **Grafana** : http://localhost:30020 (admin/admin)
-   Tableaux de bord fournis pour :
    -   compteurs d'échec et succès de la saga
    -   latence moyenne de la saga
    -   latence des événements
    -   compteurs de événements emis et consomés

---

## Tests

### Lancer les tests unitaires et d'intégration :

-   Lancer les tests unitaires

```bash
npm run test:unit
```

-   Lancer les tests d'intégrations

````bash
npm run test:integration

````

### Tests API

Les tests peuvent être réalisés avec **Postman**

---

## Simulation des cas d’échec

Pour tester la résilience de la saga, vous pouvez simuler différents scénarios d’échec :

-   **Échec de réservation du stock** : modifiez la quantité d’un produit pour dépasser le stock disponible.
-   **Échec de paiement** : metter le montant du paiment pour qu’il soit invalide.


Chaque échec déclenchera automatiquement les compensations prévues (remboursement, libération du stock.), visibles dans les logs et les métriques Prometheus.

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

Un pipeline est défini dans [.github/workflows/order-service.yaml](.github/workflows/order-service.yaml), déclenché à chaque push ou pull request sur la branche `main`
Le pipeline effectue les étapes suivantes :

-   Lint du code
-   Tests unitaires
-   Build de l'image Docker
-   Publication automatique sur Docker Hub

Assurez-vous d'avoir configuré vos identifiants Docker Hub dans GitHub secrets:

-   `DOCKER_USERNAME`
-   `DOCKER_PASSWORD`
