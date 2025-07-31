import app from "./app";
import { connectRedis } from "../src/infrastructure/redis/redis-client";
import { nats } from "./infrastructure/nats/nats";
async function bootstrap() {
    try {
        await connectRedis();
        // Connexion à NATS
        await nats.connect();
        console.log("[NATS] Connexion établie depuis orchestrator-service");

        const port = process.env.PORT ?? 5002;
        app.listen(port, () => {
            console.log(`Saga service running on port ${port}`)
        });
    } catch (err) {
        console.error("Échec du démarrage :", err)
        process.exit(1)
    }
}
bootstrap();