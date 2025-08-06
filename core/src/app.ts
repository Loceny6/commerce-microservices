import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@/infrastructure/swagger/swagger.config.ts";
import storeRoutes from "@/interface/routes/store.routes.ts";
import userRoutes from "@/interface/routes/user.routes.ts";
import reportRoutes from "@/interface/routes/report.routes.ts";
import authenticateToken from "@/interface/middlewares/auth.middleware.ts";
import { loggerMiddleware } from "@/shared/logger";
import {
    metricsHandler,
    metricsMiddleware,
} from "@/interface/middlewares/metrics.middleware.ts";
import dotenv from "dotenv";
import { nats } from "@/infrastructure/nats/nats";
import { CorePubSub } from "./interface/pubsub/CorePubSub";
import { PrismaEventStoreRepository } from "./infrastructure/prisma/PrismaEventStoreRepository";
import {eventStoreRouter} from "@/interface/routes/event.routes.ts";
import { EventStoreController } from "./interface/controllers/event-store.controller";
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

    app.use("/api/v1", (req, res, next) => {
        authenticateToken(req, res, next);
    });

    // Swagger
    app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

    const pubsubRepo = new PrismaEventStoreRepository();
    const corePubSub = new CorePubSub(pubsubRepo);

    await corePubSub.registerSubscribers().catch(err => {
        console.error("Erreur lors de l'enregistrement des abonnés CorePubSub:", err);
    });
    //les autres routes
    app.use("/api/v1/stores", storeRoutes);
    app.use("/api/v1/users", userRoutes);
    app.use("/api/v1/report", reportRoutes);
    app.use("/api/v1/events", eventStoreRouter(new EventStoreController(pubsubRepo)));
}
start();

export default app;
