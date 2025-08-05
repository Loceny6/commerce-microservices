import app from "@/app";
import { connectRedis } from "@/infrastructure/redis/redis-client";
async function bootstrap() {
    try {
        // Connexion à Redis
        await connectRedis();
        const port = process.env.PORT ?? 5011;
        app.listen(port, () => {
            console.log(`Notification Service running on port ${port}`)
        });
    }catch(err) {
        console.error("Échec du démarrage :", err)
        process.exit(1)
    }
}
bootstrap();