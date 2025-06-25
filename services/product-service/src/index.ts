import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@/infrastructure/swagger/swagger.config.ts";
import productRoutes from "@/interface/routes/product.routes.ts";
import authenticateToken from "@/interface/middlewares/auth.middleware.ts";
import { loggerMiddleware } from "@/shared/logger";
import {
    metricsHandler,
    metricsMiddleware,
} from "@/interface/middlewares/metrics.middleware.ts";
import { connectRedis } from "@/infrastructure/redis/redis-client";
import dotenv from "dotenv";

dotenv.config();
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

app.use("/api/v1", (req, res, next) => {
    authenticateToken(req, res, next);
});

// Swagger
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
//les autres routes
app.use("/api/v1/products", productRoutes);

async function bootstrap() {
    const port = process.env.PORT || 5000;
    await connectRedis();
    app.listen(port, () => {
        console.log(`Product API backend running at http://localhost:${port}`);
    });

}
bootstrap();

export default app;
