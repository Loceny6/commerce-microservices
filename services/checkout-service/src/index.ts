import app from "@/app";
import {connectRedis} from "@/infrastructure/redis/redis-client.ts";
async function bootstrap() {
    try {
        const port = process.env.PORT ?? 5002;
        await connectRedis();
        app.listen(port, () => {
            console.log(`Checkout Service running on port ${port}`)
        });
    }catch(err) {
        console.error("Échec du démarrage :", err)
        process.exit(1)
    }
}
bootstrap();