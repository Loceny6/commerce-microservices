/* eslint-disable @typescript-eslint/no-unused-expressions */
import redisClient from "@/infrastructure/redis/redis-client.ts";
import {prismaClient} from "@/infrastructure/prisma/prisma-client.ts";

afterAll(async () => {
    if (redisClient.isOpen) {
        await redisClient.quit();
    }
    prismaClient.$disconnect
});