import client from "prom-client";

// Création du registre de métriques
const register = new client.Registry();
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
  buckets: [0.01, 0.1, 0.5, 1, 2, 5] // en secondes
});
register.registerMetric(eventLatency);

export default register;