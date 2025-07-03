import app from "./app";
import {connectRedis} from "../src/infrastructure/redis/redis-client";
async function bootstrap() {
    try {
        const port = process.env.PORT ?? 5001;
        await connectRedis();
        app.listen(port, () => {
            console.log(`Cart Service running on port ${port}`)
        });
    }catch(err) {
        console.error("Échec du démarrage :", err)
        process.exit(1)
    }
}
bootstrap();