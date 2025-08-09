import client from 'prom-client';
const register = new client.Registry();

export const sagaDuration = new client.Histogram({
    name: 'saga_duration_seconds',
    help: 'Durée de la saga en secondes',
    labelNames: ['status'],
    buckets: [0.5, 1, 2, 5, 10, 20]
});
register.registerMetric(sagaDuration);

export const sagaFailures = new client.Counter({
    name: 'saga_failures_total',
    help: 'Nombre total de sagas échouées'
});
register.registerMetric(sagaFailures);

export const sagaSuccess = new client.Counter({
    name: 'saga_success_total',
    help: 'Nombre total de sagas reussies'
});
register.registerMetric(sagaSuccess);

export const sagaStatus = new client.Counter({
    name: 'saga_status_total',
    help: 'Nombre total de sagas terminées',
    labelNames: ['sagaStatus'],
});
register.registerMetric(sagaStatus);

export const sagaMachineStatus = new client.Counter({
    name: 'saga_machine_status_total',
    help: 'Nombre total de statuts de machine de saga',
    labelNames: ['machineStatus'],
});
register.registerMetric(sagaMachineStatus);

export const sagaSteps = new client.Counter({
    name: 'saga_steps',
    help: 'Nombre de steps dans une saga en cours',
    labelNames: ['stepName', 'status'],
});
register.registerMetric(sagaSteps);

// Création du registre de métriques
export const eventsEmitted = new client.Counter({
    name: "events_emitted_total",
    help: "Nombre total d'événements émis",
    labelNames: ["event_type", "service"],
});
register.registerMetric(eventsEmitted);

export const eventsConsumed = new client.Counter({
    name: "events_consumed_total",
    help: "Nombre total d'événements consommés",
    labelNames: ["event_type", "service"],
});
register.registerMetric(eventsConsumed);

export const eventLatency = new client.Histogram({
    name: "event_processing_latency_seconds",
    help: "Latence entre l'émission et la consommation",
    labelNames: ["event_type", "service"],
    buckets: [0.01, 0.1, 0.5, 1, 2, 5]
});
register.registerMetric(eventLatency);

export const sagaLatencyHistogram = new client.Histogram({
    name: "saga_order_latency_seconds",
    help: "Durée complète d'une saga de commande (créée → confirmée)",
    labelNames: ["service"],
    buckets: [0.01, 0.1, 0.5, 1, 2, 5, 10, 30],
});
register.registerMetric(sagaLatencyHistogram);

export const sagaOrderCounter = new client.Counter({
    name: "saga_order_total",
    help: "Nombre total de sagas de commande traitées",
    labelNames: ["status"],
});
register.registerMetric(sagaOrderCounter);

export default register;