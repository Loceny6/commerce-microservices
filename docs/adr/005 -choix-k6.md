# ADR: Choix de K6 pour les tests de charge HTTP

## TITLE
Utilisation de K6 pour les tests de charge du système distribué

## STATUS
Accepté – Labo LOG430 (2025)

## CONTEXT
Le système nécessite une évaluation de la robustesse et de la performance sous différentes charges (concurrentes et soutenues). Plusieurs outils de test de charge sont disponibles :
- **Apache JMeter** : riche mais lourd, orienté GUI.
- **Locust** : flexible en Python.
- **K6** : moderne, simple, scriptable en JavaScript, bien intégré CI/CD.

Le besoin inclut la génération de requêtes HTTP vers les APIs exposées par le load balancer NGINX, avec des scénarios personnalisés.

## DECISION
Le projet utilise **K6**, avec un script personnalisé en JavaScript définissant un scénario de montée en charge progressive. Les étapes incluent :
- Requêtes GET sur `/stock` et `/reports/sales`
- Requêtes PUT sur `/products/{id}`
- Analyse de latence (p95) et taux d’échec

## CONSEQUENCE
- Génération de charges réalistes et reproductibles.
- Intégration possible dans un pipeline GitHub Actions si souhaité.
- Facilité à observer l’impact de la montée en charge sur la latence et la tolérance aux pannes via NGINX.

## COMPLIANCE
- Compatible avec les objectifs du laboratoire : tester la robustesse du système distribué.
- Résultats compatibles avec une analyse dans Prometheus/Grafana via métriques externes.

## NOTE
Des tests de stress plus poussés ou orientés utilisateurs peuvent être ajoutés avec d’autres outils (ex: Locust) si nécessaire.
