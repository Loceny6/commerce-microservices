import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@/infrastructure/swagger/swagger.config";
import { paymentRouter } from "@/interface/routes/PaymentRouter";
import { loggerMiddleware } from "@/shared/logger";
import { metricsHandler, metricsMiddleware, } from "@/interface/middlewares/metrics.middleware";
import dotenv from "dotenv";
import { PrismaPaymentRepository } from "./infrastructure/prisma/PrismaPaymentRepository";
import { PaymentController } from "./interface/controllers/PaymentController";
import authenticateToken from "./interface/middlewares/auth.middleware";

dotenv.config();
const app = express();

app.use(express.json());
app.use(loggerMiddleware);
app.use(metricsMiddleware)
app.use(authenticateToken);

app.get("/metrics", metricsHandler);
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}));

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const paymentRepository = new PrismaPaymentRepository();
const paymentController = new PaymentController(paymentRepository);

app.use("/api/v1/payments", paymentRouter(paymentController));

export default app;
