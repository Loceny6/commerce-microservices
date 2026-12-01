import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@/infrastructure/swagger/swagger.config";
import { loggerMiddleware } from "@/shared/logger";
import {
    metricsHandler,
    metricsMiddleware,
} from "@/interface/middlewares/metrics.middleware";
import { CartApiClient } from "./infrastructure/http/CartApiClient";
import { config } from "./config/config";
import { OrderPubSub } from "./interface/pubsub/OrderPubSub";
import { PrismaOrderRepository } from "./infrastructure/prisma/PrismaOrderRepository";
import { CommandController } from "./interface/controllers/CommandController";
import { QueryController } from "./interface/controllers/QueryController";
import { commandRouter } from "./interface/routes/comand.routes";
import { queryRouter } from "./interface/routes/query.routes";

const app = express();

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
const prismaOrderRepo = new PrismaOrderRepository();
export const orderPubSub = new OrderPubSub(prismaOrderRepo);

// Initialize OrderController with dependencies
const commandController = new CommandController(cartClient, prismaOrderRepo, orderPubSub);
const queryController = new QueryController(prismaOrderRepo);

// Define routes
app.use("/api/v1/orders", commandRouter(commandController));
app.use("/api/v1/orders", queryRouter(queryController));

export default app;
