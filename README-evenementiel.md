# Service Événementiel – Labo 7

## 1. Instructions de déploiement

### Prérequis

-   Docker et Docker Compose installés
-   Node.js >= 18 et npm installés (pour développement local)

### Lancement complet (recommandé)

```bash
docker-compose up --build
```

Cela démarre tous les services (order, stock, payment, sale, notification, NATS, Postgres, Redis, Prometheus, Grafana, etc.).

### Lancement d’un service seul (exemple : order-service)

```bash
cd services/order-service
npm install
npm run build
npm start
```

## 2. Commandes pour exécuter et tester

### Lancer les tests unitaires

```bash
# Depuis la racine d’un service (ex: stock-service)
npm test
```

### Tester les endpoints API

-   Utiliser Postman, Insomnia ou curl
-   Exemple :

```bash
curl -X POST http://localhost:3001/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{"userId": "user1", "items": [{"productId": 1, "quantity": 2}]}'
```

### Accéder à la documentation Swagger

-   http://localhost:3001/api/docs (order-service)
-   http://localhost:3002/api/docs (stock-service)
-   etc.

### Accéder à Grafana

-   http://localhost:3005 (admin/admin par défaut)

## 3. Procédure pour simuler succès/échec de la saga

### Cas de succès (commande complète)

1. Créer une commande via l’API order-service
2. Vérifier que tous les événements sont publiés (commande_cree, stock_reserve, paiement_reussi, vente_enregistree, commande_confirmee)
3. Vérifier la notification de succès
4. Observer les métriques dans Grafana

### Cas d’échec (exemples)

-   **Stock insuffisant** :
    -   Créer une commande avec un produit dont le stock est à 0
    -   L’événement `stock_reservation_echouee` sera publié, la saga sera compensée (`commande_echouee`)
-   **Paiement refusé** :
    -   Simuler un paiement refusé (ex: carte test, montant trop élevé)
    -   L’événement `paiement_echoue` sera publié, la saga sera compensée
-   **Vente KO** :
    -   Simuler une erreur dans sale-service (ex: DB down)
    -   L’événement `vente_enregistrement_echouee` sera publié, la saga sera compensée

### Vérification

-   Les événements de compensation (`commande_echouee`, notifications d’échec) sont bien publiés
-   Les métriques de saga (succès/échec) sont visibles dans Grafana
-   Les logs structurés montrent le cheminement de la saga

---

Pour toute question, voir le dossier `docs/` ou contacter l’équipe pédagogique.
