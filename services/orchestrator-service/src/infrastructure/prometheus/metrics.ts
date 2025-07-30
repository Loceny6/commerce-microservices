import client from 'prom-client';
export const register = new client.Registry();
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