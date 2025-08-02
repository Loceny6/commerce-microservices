import express from "express";
import { loggerMiddleware } from "@/shared/logger";
import {
    metricsHandler,
    metricsMiddleware,
} from "@/interface/middlewares/metrics.middleware.ts";
import dotenv from "dotenv";
import { nats } from "./infrastructure/nats/nats";
import { NodemailerNotificationAdapter } from "./infrastructure/mailer/NodemailerNotificationAdapter";
import { NotificationPubSub } from "./interface/pubsub/NotificationPubSub";

dotenv.config();
const app = express();

async function start() {
    await nats.connect();
    app.use(express.json());
    app.use(loggerMiddleware);
    app.use(metricsMiddleware);

    app.get("/metrics", metricsHandler);

    const mailerAdapter = new NodemailerNotificationAdapter();
    const notificationPubSub = new NotificationPubSub(mailerAdapter);
    await notificationPubSub.registerSubscribers().catch(err => {
        console.error("[NATS] Error registering subscribers:", err);
    });
}
start();

export default app;
