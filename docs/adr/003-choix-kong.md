# Architectural Decision Record: Choix de Kong comme API Gateway

## TITLE

Adoption de **Kong Gateway** comme solution de gestion des entrées (API Gateway) dans l’architecture microservices.

## STATUS

Accepté

## CONTEXT

Le système de gestion e-commerce (ex: service de panier, ventes, stock) évolue vers une architecture microservices. Afin d’unifier et sécuriser l’accès à ces services via une **entrée unique**, il est nécessaire d’adopter une API Gateway. Les exigences clés sont :

- Centralisation des points d’entrée API pour tous les services backend.
- Gestion de l’authentification (clé API, JWT, OAuth).
- Mise en cache, gestion du trafic, monitoring et logging des requêtes.
- Support des plugins personnalisables pour observabilité et sécurité.
- Compatibilité avec une base de données PostgreSQL pour la persistance.
- Déploiement flexible en local et en cloud via Docker.

## DECISION

J'ai choisi **Kong Gateway (en mode DB)** comme solution car :

- C’est une solution open-source mature, extensible et très utilisée.
- Elle propose de nombreux plugins natifs (auth, rate limiting, Prometheus, etc.).
- Elle est compatible avec Docker, Postgres et l’infrastructure existante.
- Elle permet la gestion déclarative via `deck` (infrastructure-as-code).
- Elle dispose d’une interface Admin API simple et bien documentée.

## CONSEQUENCE

- Kong est déployé avec une base PostgreSQL via `docker-compose`.
- Le déploiement des routes/services/plugins est automatisé via `deck gateway sync`.
- Tous les services sont désormais accédés via un endpoint commun `gateway:8000`.
- Des plugins sont utilisés pour l’authentification par clé API, la métrique Prometheus, le CORS, etc.
- Le contrôle d’accès, la journalisation, et l’observabilité sont améliorés dès la couche d’entrée.

## COMPLIANCE

- Architecture découplée, chaque service reste indépendant derrière la gateway.
- Suivi des accès et gestion de la sécurité centralisés.
- Gestion déclarative via YAML versionné (`kong.yaml`) pour reproductibilité et CI/CD.
- Administration facilitée via Admin API ou interface utilisateur (Konga si besoin).

## NOTE

Ce choix pourra évoluer vers Kong Gateway Enterprise si des besoins comme la gestion fine de RBAC, les alertes ou le support technique deviennent nécessaires.

Version 1.0  
Date : 15 juillet 2025
