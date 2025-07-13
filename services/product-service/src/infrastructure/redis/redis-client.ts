import {createClient} from 'redis';
import * as process from "node:process";

const redisClient = createClient(
    {url: process.env.NODE_ENV === 'production' ? 'redis://redis:6379' : 'redis://localhost:6384'});

redisClient.on('error', (err) => {
    console.error('Redis error:', err);
});

export async function connectRedis() {
    if (!redisClient.isOpen) {
        await redisClient.connect();
    }
}

export default redisClient;
