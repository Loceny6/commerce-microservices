/* eslint-disable @typescript-eslint/no-explicit-any */
import {Request, Response, NextFunction} from "express";
import redisClient from "@/infrastructure/redis/redis-client.ts";
import {errorResponse} from "@/interface/utils/api-response.utils.ts";
import dotenv from "dotenv";

dotenv.config();
const cacheEnabled = process.env.CACHE_ENABLED === "true";

export function cache(keyGenerator: (req: Request) => string, expiration = 60) {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!cacheEnabled || req.query.noCache === "true") {
            return next();
        }
        const key = keyGenerator(req);
        try {
            const cached = await redisClient.get(key);
            if (cached) {
                res.status(200).json(JSON.parse(cached));
                return;
            }

            const originalJson = res.json.bind(res);
            res.json = (body: any): Response => {
                redisClient
                    .set(key, JSON.stringify(body), {EX: expiration})
                    .catch(console.error);
                return originalJson(body);
            };

            next();
        } catch (err: any) {
            res.status(500).json(errorResponse(req.originalUrl, 'Redis cache error', 500, err.message));
            next();
        }
    };
}

export async function invalidateCache(prefix: string, req: Request, res: Response) {
    try {
        const keys = await redisClient.keys(`${prefix}:*`);
        if (keys.length > 0) {
            for (const k of keys) {
                await redisClient.del(k);
            }
        }
    } catch (err: any) {
        res.status(500).json(errorResponse(req.originalUrl, `Erreur lors de l'invalidation du cache pour ${prefix}:`, 500, err.message));

        console.error(`Erreur lors de l'invalidation du cache pour ${prefix}:`, err);
    }
}