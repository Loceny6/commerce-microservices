# Architectural Decision Record: Choix de Pino pour le logging

## TITLE

Adoption de **Pino** comme bibliothèque de journalisation (logger) pour le service de gestion de panier.

## STATUS

Accepté

## CONTEXT

Le service de gestion de panier repose sur une architecture Express.js et nécessite une solution de **journalisation structurée**, rapide, et adaptée à un environnement potentiellement microservices. Les exigences principales sont les suivantes :

- Faible surcharge de performance pour les opérations de logging.
- Logs lisibles en développement et structurés (JSON) en production.
- Intégration facile avec Express.
- Support de la journalisation HTTP, des erreurs, et des événements métier.
- Compatibilité avec des systèmes de collecte/agrégation de logs (Logstash, Loki, Grafana, etc.).

## DECISION

J'ai choisi **Pino** comme solution de logging car :

- Il est l’un des loggers les plus rapides dans l’écosystème Node.js.
- Il produit des logs structurés en JSON, facilitant leur traitement par des outils comme ELK, Grafana Loki, etc.
- Il s’intègre facilement avec Express via `pino-http`.
- Il permet un paramétrage flexible (niveaux de log, transports, prettifier en dev).
- Il a une communauté active, une documentation solide, et est maintenu.

## CONSEQUENCE

- Le middleware `pino-http` est utilisé pour capturer automatiquement les requêtes entrantes, leur durée, et le code de réponse.
- Un logger `pino` personnalisé est instancié pour le logging métier (ex. : ajout/suppression d’un produit au panier).
- En développement, les logs sont "prettifiés" pour la lisibilité via `pino-pretty`.
- En production, les logs sont émis en JSON compact, compatibles avec les agrégateurs de logs.
- Il est possible d’ajouter facilement un transport (ex: vers Loki ou Graylog) selon les besoins futurs.

## COMPLIANCE

- Respect des bonnes pratiques de journalisation : niveaux de log (`info`, `warn`, `error`), corrélation avec les requêtes HTTP, format structuré.
- Journalisation automatique des erreurs via un middleware global.
- Facilité d’ajout de contexte (userId, cartId, etc.) dans les logs.
- Configuration centralisée du logger pour réutilisation dans tous les modules.

## NOTE

Ce choix est évolutif. En cas de besoin plus avancé (tracing distribué, logs multi-services), des outils comme OpenTelemetry pourront être intégrés en complément.

Version 1.0  
Date : 15 Juillet 2025
