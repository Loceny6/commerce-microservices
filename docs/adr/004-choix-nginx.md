# ADR: Choix de NGINX comme Load Balancer

## TITLE
Utilisation de NGINX comme load balancer HTTP dans l’environnement Docker

## STATUS
Accepté – Labo LOG430 (2025)

## CONTEXT
Le système distribué met en œuvre plusieurs instances backend Node.js exposant une API REST, nécessitant un mécanisme d’équilibrage de charge (load balancing) pour assurer la répartition du trafic et la résilience en cas de montée en charge.

Plusieurs options étaient considérées :
- **HAProxy** : robuste, supporte les niveaux L4/L7, health checks actifs, métriques Prometheus.
- **NGINX** : plus simple à configurer, supporte le reverse proxy HTTP, intégré à l’écosystème web.

Le projet étant un laboratoire académique (LOG430), la simplicité de mise en œuvre et la disponibilité immédiate ont été priorisées.

## DECISION
Le projet utilisera **NGINX** comme load balancer HTTP entre les services backend Docker. Le fichier de configuration est personnalisé pour :
- activer le keep-alive entre NGINX et les backends,
- gérer les erreurs via `proxy_next_upstream`,
- limiter les timeouts,
- répartir les requêtes en round-robin.

## CONSEQUENCE
- Le système tolère la panne d’un serveur backend tant que NGINX le détecte par timeout ou erreur HTTP (pas de health checks actifs).
- NGINX ne permet pas un monitoring de santé granulaire des serveurs (limité comparé à HAProxy).
- Une migration vers HAProxy est envisageable dans un contexte professionnel ou de forte montée en charge.

## COMPLIANCE
- Conforme aux contraintes du laboratoire (simplicité, Docker-only).
- Compatible avec les métriques Prometheus (via NGINX exporter si nécessaire).

## NOTE
Ce choix a été fait pour des raisons de simplicité. Il pourra être révisé dans une future itération orientée production avec observabilité avancée.
