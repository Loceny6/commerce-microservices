import register from "@/shared/metrics";
import { Request, Response, NextFunction } from "express";
import client from "prom-client";

// Création du registre de métriques

// Collecte des métriques système (CPU, RAM, etc.)
client.collectDefaultMetrics({ register });

// Histogramme pour la latence des requêtes
const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Durée des requêtes HTTP",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.1, 0.3, 0.5, 1, 1.5, 2, 5],
});
register.registerMetric(httpDuration);

// Compteur total des requêtes HTTP
const httpRequestCounter = new client.Counter({
  name: "http_requests_total",
  help: "Nombre total de requêtes HTTP",
  labelNames: ["method", "route", "status_code"],
});
register.registerMetric(httpRequestCounter);

// Middleware pour mesurer et compter chaque requête
function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const end = httpDuration.startTimer({ method: req.method, route: req.path });

  res.on("finish", () => {
    end({ status_code: res.statusCode });
    httpRequestCounter.inc({
      method: req.method,
      route: req.path,
      status_code: res.statusCode,
    });
  });

  next();
}

// Handler pour exposer /metrics à Prometheus
function metricsHandler(req: Request, res: Response) {
  res.set("Content-Type", register.contentType);
  register.metrics().then((metrics) => {
    res.end(metrics);
  });
}

export { metricsMiddleware, metricsHandler };
