# ADR 2 – Persistance de l’état de la saga via PostgreSQL + Prisma

**STATUS**: Acceptée

## CONTEXT

Le processus de commande est long et réparti entre plusieurs micro-services. Pour garantir la résilience du système, notamment en cas de redémarrage ou d’échec, il est nécessaire de persister l’état de la saga à chaque étape clé.

## DECISION

Nous avons décidé de persister les états et étapes dans une base de données PostgreSQL via Prisma ORM. Cette structure conserve l’état, les étapes, les erreurs éventuelles et la durée du traitement.

## CONSEQUENCE

**Positif :**

-   Permet la reprise et le diagnostic en cas de redémarrage ou d’échec.
-   Historique détaillé du déroulement des commandes.
-   Intégration native avec Prisma déjà utilisé dans nos services.

**Négatif :**

-   Génère un flux important d’écritures dans la base.
-   Introduit une dépendance forte à la structure du modèle Prisma.

## COMPLIANCE

-   Conforme aux bonnes pratiques de persistance dans les sagas orchestrées.
-   Aligne les logs fonctionnels avec les métriques Prometheus.
