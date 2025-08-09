import app from "./app";
import { connectRedis } from "../src/infrastructure/redis/redis-client";
async function bootstrap() {
    try {
        await connectRedis();
        const port = process.env.PORT ?? 5002;
        app.listen(port, () => {
            console.log(`Order service running on port ${port}`)
        });
    } catch (err) {
        console.error("Échec du démarrage :", err)
        process.exit(1)
    }
}
bootstrap();