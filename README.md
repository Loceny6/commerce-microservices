# Architecture Hybride – Monolithique et Microservices

Ce projet met en œuvre une architecture hybride combinant une application monolithique (backend principal) et plusieurs microservices. Il est destiné à la démonstration des concepts d'observabilité, cache, load balancing et API Gateway dans le cadre du laboratoire LOG430.

## Structure du projet

```
.
├── core/                  # Application monolithique (Express)
│   └── ...               # Contrôleurs, routes, Prisma, cache Redis, etc.
├── services/             # Microservices (Express + Prisma + Redis)
│   ├── cart-service/    
    ├── checkout-service/
    ├── customer-service/
│   ├── product-service
    ├── stock-service/
│   ├── sale-service/
│   └── checkout-service/
├── kong.yaml             # Configuration déclarative pour Kong Gateway (deck)
├── docker-compose.yml    # Déploiement de Kong, PostgreSQL, Redis, Prometheus, Grafana
└── README.md             # Ce fichier
```

Pour toutes exécution sur un service

```bash
cd services/nom_de_service
```

Un fichier README existe pour chaque service afin d'expliquer le fonctionnement

## Déploiement

L'ensemble des services (monolithique et microservices) sont conteneurisés. Le déploiement se fait via `docker-compose` à la racine du projet.

### Lancer tous les services :
```bash
docker-compose up --build
```

### Services exposés :
- Kong Gateway : `http://localhost:8000`
- Monolithe (via Kong) : `http://localhost:8000/core`
- Microservices (via Kong) : `http://localhost:8000/api/v1/...`
- Prometheus : `http://localhost:9090`
- Grafana : `http://localhost:3000` (admin/admin)
- PostgreSQL : `localhost:5432`
- Redis : `localhost:6379`

## Observabilité

- Tous les services exposent des métriques Prometheus via `/metrics`
- Un dashboard Grafana est préconfiguré pour visualiser la latence, le taux de succès, les erreurs, etc.
- Les performances sont analysées via des tests K6 sur différents scénarios (avec/sans cache, avec/sans Gateway).

## API Gateway (Kong)

- Kong est configuré en mode DB (base PostgreSQL)
- La configuration se fait via Deck (`kong.yaml`)
- Les routes, services et plugins (auth, Prometheus) sont déclarés dans ce fichier.

---

© LOG430 - Été 2025
