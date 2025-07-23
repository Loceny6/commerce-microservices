import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@/infrastructure/swagger/swagger.config";
import { loggerMiddleware } from "@/shared/logger";
import {
    metricsHandler,
    metricsMiddleware,
} from "@/interface/middlewares/metrics.middleware";
import { sagaRouter } from "@/interface/routes/saga.routes";
import { SagaController } from "./interface/controllers/SagaController";
import { SaleApiClient } from "./infrastructure/http/SaleApiClient";
import { StockApiClient } from "./infrastructure/http/StockApiClient";
import { PaymentApiClient } from "./infrastructure/http/PaymentApiClient";
import { CartApiClient } from "./infrastructure/http/CartApiClient";
import { config } from "./config/config";
import { PrismaSagaLogRepository } from "./infrastructure/prisma/PrismaSagaLogRepository";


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

// Initialize API clients with base URL and headers
const saleClient = new SaleApiClient(config.baseUrl!, config.services.sale.headers);
const cartClient = new CartApiClient(config.baseUrl!, config.services.cart.headers);
const paymentClient = new PaymentApiClient(config.baseUrl!, config.services.payment.headers);
const stockClient = new StockApiClient(config.baseUrl!, config.services.stock.headers);

const prismaRepo = new PrismaSagaLogRepository()

// Initialize SagaController with dependencies
const sagaController = new SagaController(stockClient, cartClient, paymentClient, saleClient, prismaRepo);

app.use("/api/v1/checkout", sagaRouter(sagaController));

export default app;
