import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@/infrastructure/swagger/swagger.config.ts";
import checkoutRoutes from "@/interface/routes/checkout.routes.ts";
import authenticateToken from "@/interface/middlewares/auth.middleware.ts";
import { loggerMiddleware } from "@/shared/logger";
import {
    metricsHandler,
    metricsMiddleware,
} from "@/interface/middlewares/metrics.middleware.ts";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import {corsMiddleware} from "@/interface/middlewares/cors.middleware.ts";

dotenv.config();
const app = express();

app.use(express.json());
app.use(loggerMiddleware);
app.use(metricsMiddleware);

app.get("/metrics", metricsHandler);

app.use(corsMiddleware);
app.use("/api/v1", (req, res, next) => {
    authenticateToken(req, res, next);
});
app.use(bodyParser.json());
app.use('/api/v1', checkoutRoutes);
// Swagger
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

export default app;
