import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@/infrastructure/swagger/swagger.config.ts";
import saleRoutes from "@/interface/routes/sale.routes.ts";
import { loggerMiddleware } from "@/shared/logger";
import {
    metricsHandler,
    metricsMiddleware,
} from "@/interface/middlewares/metrics.middleware.ts";
import dotenv from "dotenv";
import authenticateToken from "@/interface/middlewares/auth.middleware.ts";
import { SalePubSub } from "./interface/pubsub/SalePubSub";
import { PrismaSaleRepository } from "./infrastructure/prisma/prisma-sale.repository";
import { nats } from "./infrastructure/nats/nats";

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

    // Swagger
    app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
    app.use("/api/v1", (req, res, next) => {
        authenticateToken(req, res, next);
    });
    // Register NATS listeners
    const saleRepository = new PrismaSaleRepository(); // Assuming you have a PrismaSaleRepository
    const salePubSub = new SalePubSub(saleRepository);
    await salePubSub.registerSubscribers().catch(err => {
        console.error("[NATS] Error registering subscribers:", err);
    });
    //les autres routes
    app.use("/api/v1/sales", saleRoutes);
}

start();
export default app;
