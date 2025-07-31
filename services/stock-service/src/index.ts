import app from "@/app";
import {nats} from "./infrastructure/nats/nats";
async function bootstrap() {
    try {
        const port = process.env.PORT ?? 5006;

        await nats.connect();

        app.listen(port, () => {
            console.log(`Stock Service running on port ${port}`)
        });
    } catch (err) {
        console.error("Échec du démarrage :", err)
        process.exit(1)
    }
}
bootstrap();