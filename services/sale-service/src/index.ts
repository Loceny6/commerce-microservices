import { SalePubSub } from "./interface/pubsub/SalePubSub";
import { PrismaSaleRepository } from "./infrastructure/prisma/prisma-sale.repository";
import { nats } from "./infrastructure/nats/nats";
import app from "@/app";
import {connectRedis} from "@/infrastructure/redis/redis-client.ts";
async function bootstrap() {
    try {
        const port = process.env.PORT ?? 5005;
        await connectRedis();
        await nats.connect();
        const salePubSub = new SalePubSub(new PrismaSaleRepository());
        await salePubSub.registerSubscribers();
        app.listen(port, () => {
            console.log(`Sale Service running on port ${port}`)
        });
    }catch(err) {
        console.error("Échec du démarrage :", err)
        process.exit(1)
    }
}
bootstrap();