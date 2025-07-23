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


export const sagaStepsReached = new client.Counter({
    name: 'saga_steps_total',
    help: 'Nombre de fois qu’une étape a été atteinte',
    labelNames: ['step']
});
register.registerMetric(sagaStepsReached);

export const sagaStepsDuration = new client.Histogram({
    name: 'saga_step_duration_seconds',
    help: 'Durée des étapes de la saga en secondes',
    labelNames: ['step'],
    buckets: [0.1, 0.3, 0.5, 1, 2, 5]
});
register.registerMetric(sagaStepsDuration);

export const sagaStepsSuccess = new client.Counter({
    name: 'saga_steps_success_total',
    help: 'Nombre total d’étapes de saga réussies',
    labelNames: ['step']
});
register.registerMetric(sagaStepsSuccess);

export const sagaStepsFailure = new client.Counter({
    name: 'saga_steps_failure_total',
    help: 'Nombre total d’étapes de saga échouées',
    labelNames: ['step']
});
register.registerMetric(sagaStepsFailure);
