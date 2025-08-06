import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@/infrastructure/swagger/swagger.config";
import { logger, loggerMiddleware } from "@/shared/logger";
import { metricsHandler, metricsMiddleware, } from "@/interface/middlewares/metrics.middleware";
import dotenv from "dotenv";
import { AuditController } from "./interface/controllers/AuditController";
import authenticateToken from "./interface/middlewares/auth.middleware";
import { AuditPubSub } from "./interface/pubsub/AuditPubSub";
import { nats } from "./infrastructure/nats/nats";
import { PrismaAuditRepository } from "./infrastructure/prisma/PrismaAuditRepository";
import { auditRouter } from "./interface/routes/AuditEventRoutes";

dotenv.config();
const app = express();

async function start() {
    await nats.connect();

    app.use(express.json());
    app.use(loggerMiddleware);
    app.use(metricsMiddleware);

    app.get("/metrics", metricsHandler);
    app.use(cors({
        origin: "http://localhost:3000",
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    }));

    app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

    const auditRepo = new PrismaAuditRepository();
    const auditController = new AuditController(auditRepo);
    const auditPubSub = new AuditPubSub(auditRepo);

    await auditPubSub.registerSubscribers().catch(err => {
        logger.error(`Error registering AuditPubSub listeners: ${err}`);
    });

    // Register payment routes
    app.use("/api/v1", authenticateToken);
    app.use("/api/v1/audit/events", auditRouter(auditController));
}

start();

export default app;
