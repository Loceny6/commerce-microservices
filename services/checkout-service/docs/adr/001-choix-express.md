# Architectural Decision Record: Choix de Express.js pour le backend API

## TITLE

Adoption de **Express.js** comme framework pour implémenter les API REST du labo3.

## STATUS

Accepté 

## CONTEXT

Le projet repose sur une architecture web 3-tier où le backend expose des API REST utilisées par un frontend en Next.js. Le backend doit interagir efficacement avec une base de données PostgreSQL (via Prisma), gérer l'authentification, la validation d'entrée, et répondre aux exigences suivantes :

- Faible latence pour des appels API fréquents.
- Maintenabilité du code et structure claire.
- Intégration facile avec Prisma, Swagger (OpenAPI), et des middlewares de sécurité (CORS, rate-limiting).
- Facilité d’écriture de tests unitaires et d’intégration.

## DECISION

J'ai choisi **Express.js** comme framework de backend car :

- J'ai déjà une expérience personnelle avec lui.
- Il est léger, minimaliste, et très flexible.
- Il est largement adopté et bien documenté.
- Il s’intègre facilement avec Prisma ORM, Swagger, et les middlewares comme  `cors`.
- Il permet un découplage clair entre les couches de logique (routes, services, accès aux données).
- Il est compatible avec les outils de test comme `jest`, `supertest`

## CONSEQUENCE

- L’ensemble des routes API est centralisé dans un serveur Express (`src/server.ts`) tournant sur le port 5000 (`/api/v1`).
- Les endpoints REST (UC1 à UC4) sont gérés dans des routeurs modulaires (`/routes`, `/controllers`, `/services`).
- Le frontend Next.js communique via HTTP avec ce backend Express de manière découplée.
- Les routes sont protégées via un middleware Basic Auth (Bearer).
- L’ajout futur de middlewares plus complexe, validations ou logging est simple à mettre en place.

## COMPLIANCE

- Respect des bonnes pratiques RESTful.
- Utilisation de middlewares pour les erreurs, CORS, parsing JSON, sécurité.
- Séparation claire des responsabilités (routes/controllers/services).
- Typescript pour le typage fort et la maintenabilité.
- Support Swagger/OpenAPI pour la documentation automatique.

## NOTE
Ce choix reste évolutif. Si le projet évolue vers une architecture microservices ou nécessite une structure plus formelle, une transition vers NestJS ou Fastify pourra être envisagée.
Version 1.0
Date : 12 juin 2025
