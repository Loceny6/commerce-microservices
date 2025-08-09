# ✅ Labo 7 – Architecture Événementielle (Pub/Sub, Event Sourcing, CQRS et Saga Chorégraphiée)

## Partie 1 – Architecture Événementielle (Pub/Sub, Event Sourcing, CQRS)

- [x] **Définir un scénario métier**
  - [x] Choisir un processus métier concret (ex. réclamation client, suivi colis, panier e-commerce…)
  - [x] Identifier les événements clés (ex. `ReclamationCreee`, `ColisLivre`, `PanierValide`…)

- [ ] **Implémenter les producteurs d’événements**
  - [x] Créer un ou plusieurs services producteurs qui publient des événements métier
  - [x] Utiliser un système de messagerie (**RabbitMQ, Kafka ou Redis Streams**)
  - [x] Sérialiser les événements en **JSON** (avec ID unique, horodatage, type d’événement)
  - [x] Organiser les **topics** clairement (ex. `reclamations.events`)

- [ ] **Implémenter les abonnés aux événements**
  - [x] Développer **au moins 2 services consommateurs** (ex. notifications, audit, mise à jour d’état)
  - [x] Rendre les abonnés **idempotents et robustes**
  - [x] Logguer chaque événement traité en **JSON structuré**

- [ ] **Mettre en œuvre un Event Store**
  - [x] Sauvegarder **tous les événements** dans une base (PostgreSQL, MongoDB, Redis, Kafka…)
  - [x] Implémenter une fonctionnalité de **relecture/replay** pour reconstruire l’état métier
  - [x] Offrir un **endpoint** qui montre l’état courant d’un objet reconstruit

- [ ] **Implémenter CQRS**
  - [x] Séparer **Command** et **Query** dans au moins un service
  - [x] Utiliser les événements du bus comme source de synchronisation
  - [x] Créer un ou plusieurs **read models** (projection, cache, indexation)
  - [x] Faire en sorte que les requêtes **n’impactent pas la couche métier**
  - [x] Documenter la séparation (diagramme + justification)

- [ ] **Ajouter l’observabilité**
  - [x] Ajouter des métriques :
    - [x] Nombre d’événements émis et consommés
    - [x] Latence (émission → consommation)
  - [x] Configurer **Prometheus** pour collecter les métriques
  - [x] Créer un **dashboard Grafana** pour visualiser l’activité des topics
  - [ ] Tracer les événements dans les logs structurés

---

## Partie 2 – Intégration d’une Saga Chorégraphiée

- [x] **Analyser le scénario existant**
  - [x] Reprendre le même scénario défini en Partie 1
  - [x] Identifier les services et événements impliqués

- [x] **Concevoir la saga chorégraphiée**
  - [x] Décrire le flux global de la transaction distribuée
  - [x] Définir les événements : **initiation, succès, compensation**
  - [x] Créer un **diagramme de séquence** pour la coordination

- [x] **Mise en œuvre technique**
  - [x] Étendre les producteurs et consommateurs pour gérer la saga
  - [x] Publier des **événements compensatoires** en cas d’échec

- [x] **Tests et observabilité de la saga**
  - [x] Simuler des cas **succès** et **échec partiel**
  - [x] Ajouter des métriques spécifiques (sagas démarrées, succès, échecs)
  - [x] Intégrer les métriques dans Grafana

---

## Livrables attendus

- [ ] **Code source complet** dans `lab7/` :
  - [ ] Services producteurs et consommateurs
  - [ ] Event Store
  - [ ] Logique CQRS
  - [ ] Implémentation de la saga chorégraphiée avec événements compensatoires

- [ ] **README.md**
  - [ ] Instructions de déploiement
  - [ ] Commandes pour exécuter et tester
  - [ ] Procédure pour simuler succès/échec de la saga

- [ ] **Rapport synthétique (PDF/Markdown)**
  - [ ] Scénario métier retenu
  - [ ] Schéma de l’architecture (Pub/Sub, Event Store, CQRS)
  - [ ] Diagramme de séquence de la saga chorégraphiée
  - [ ] 2 **ADR** expliquant les choix techniques
  - [ ] Extraits d’événements (succès et compensation)
  - [ ] Exemples de relecture et logs significatifs
  - [ ] Captures d’écran Grafana (métriques générales + saga)
