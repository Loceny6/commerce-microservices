import app from "@/app";
import {connectRedis} from "@/infrastructure/redis/redis-client";
async function bootstrap() {
    try {
        const port = process.env.PORT ?? 5006;
        await connectRedis();
        app.listen(5006,'0.0.0.0',  () => {
            console.log(`Stock Service running on port ${port}`)
        });
    }catch(err) {
        console.error("Échec du démarrage :", err)
        process.exit(1)
    }
}
bootstrap();