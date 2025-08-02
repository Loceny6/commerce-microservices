import { logger } from "@/shared/logger";
import { connect, NatsConnection, StringCodec, Subscription } from "nats";

class NatsClient {
    private static instance: NatsClient;
    private nc?: NatsConnection;
    private readonly sc = StringCodec();

    private constructor() { }

    public static getInstance(): NatsClient {
        if (!NatsClient.instance) {
            NatsClient.instance = new NatsClient();
        }
        return NatsClient.instance;
    }

    public async connect(url: string = "nats://nats:4222"): Promise<void> {
        if (!this.nc) {
            this.nc = await connect({ servers: url });
            logger.info(`[NATS] Connected to ${url}`);
        }
    }

    public async publish(subject: string, data: object): Promise<void> {
        if (!this.nc) throw new Error("NATS not connected");
        this.nc.publish(subject, this.sc.encode(JSON.stringify(data)));
    }

    public subscribe(subject: string, handler: (data: any) => void): Subscription {
        if (!this.nc) throw new Error("NATS not connected");
        const sub = this.nc.subscribe(subject);
        (async () => {
            for await (const msg of sub) {
                try {
                    const decoded = JSON.parse(this.sc.decode(msg.data));
                    handler(decoded);
                } catch (e: any) {
                    logger.error("[NATS] Failed to decode message", e);
                }
            }
        })();
        return sub;
    }

    public async disconnect(): Promise<void> {
        if (this.nc) {
            await this.nc.drain();
            this.nc = undefined;
        }
    }
}
const nats = NatsClient.getInstance();
export { nats };