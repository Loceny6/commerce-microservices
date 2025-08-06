import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@/infrastructure/swagger/swagger.config";
import stockRoutes from "@/interface/routes/stock.routes";
import storeRoutes from "@/interface/routes/store.routes";
import { loggerMiddleware } from "@/shared/logger";
import {
    metricsHandler,
    metricsMiddleware,
} from "@/interface/middlewares/metrics.middleware.ts";
import dotenv from "dotenv";
import authenticateToken from "./interface/middlewares/auth.middleware";
import { StockPubSub } from "./interface/listeners/StockPubSub";
import { PrismaStockRepository } from "./infrastructure/prisma/PrismaStockRepository";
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

    // Register NATS listeners
    const prismaStockRepository = new PrismaStockRepository();
    const stockListener = new StockPubSub(prismaStockRepository);
    stockListener.registerListeners().catch(err => {
        console.error("Erreur lors de l'initialisation des listeners NATS:", err);
    });

    // Swagger
    app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
    //les autres routes
    app.use("/api/v1", authenticateToken);
    app.use("/api/v1/stocks", stockRoutes);
    app.use("/api/v1/stocks/stores", storeRoutes);
}
start();
export default app;
