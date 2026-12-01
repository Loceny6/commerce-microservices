import { StockPubSub } from "./interface/listeners/StockPubSub";
import { PrismaStockRepository } from "./infrastructure/prisma/PrismaStockRepository";
import { nats } from "./infrastructure/nats/nats";
import app from "@/app";
import { connectRedis } from "./infrastructure/redis/redis-client";
async function bootstrap() {
    try {
        const port = process.env.PORT ?? 5006;
        await connectRedis();
        await nats.connect();
        const stockListener = new StockPubSub(new PrismaStockRepository());
        await stockListener.registerListeners();
        app.listen(port, () => {
            console.log(`Stock Service running on port ${port}`)
        });
    } catch (err) {
        console.error("Échec du démarrage :", err)
        process.exit(1)
    }
}
bootstrap();