import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@/infrastructure/swagger/swagger.config";
import { logger, loggerMiddleware } from "@/shared/logger";
import {
    metricsHandler,
    metricsMiddleware,
} from "@/interface/middlewares/metrics.middleware";
import { CartApiClient } from "./infrastructure/http/CartApiClient";
import { config } from "./config/config";
import { OrderPubSub } from "./interface/listeners/OrderPubSub";
import { CreateOrderUserCase } from "./application/usecases/CreateOrderUseCase";
import { nats } from "./infrastructure/nats/nats";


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

    const cartClient = new CartApiClient(config.baseUrl!, config.services.cart.headers);
    const orderPubSub = new OrderPubSub();
    // Register NATS listeners
    await orderPubSub.registerListeners().catch(err => {
        logger.error(`Error initializing NATS listeners: ${err.message}`);
    });

    // Initialize SagaController with dependencies
    const uc = new CreateOrderUserCase(cartClient, orderPubSub);

    app.use("/api/v1/checkout", (req, res) => uc.execute(req.body.customerId));
}

start();
export default app;
