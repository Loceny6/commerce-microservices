import { nats } from "@/infrastructure/nats/nats";
import { CorePubSub } from "./interface/pubsub/CorePubSub";
import { PrismaEventStoreRepository } from "./infrastructure/prisma/PrismaEventStoreRepository";
import app from "@/app";
import {connectRedis} from "@/infrastructure/redis/redis-client.ts";
async function bootstrap() {
    try {
        const port = process.env.PORT ?? 5009;
        await connectRedis();
        await nats.connect();
        const corePubSub = new CorePubSub(new PrismaEventStoreRepository());
        await corePubSub.registerSubscribers();
        app.listen(port, () => {
            console.log(`Core app running on port ${port}`)
        });
    }catch(err) {
        console.error("Échec du démarrage :", err)
        process.exit(1)
    }
}
bootstrap();