import {createClient} from 'redis';
import * as process from "node:process";
import { logger } from '@/shared/logger';

const redisClient = createClient(
    {url: process.env.NODE_ENV === 'production' ? 'redis://redis:6379' : 'redis://localhost:6391'});

redisClient.on('error', (err) => {
    logger.error('Redis error:', err);
});

export async function connectRedis() {
    if (!redisClient.isOpen) {
        await redisClient.connect();
    }
}

export default redisClient;
