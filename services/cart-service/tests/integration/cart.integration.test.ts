import request from 'supertest';
import {prisma} from "@/infrastructure/prisma/prisma-client";
import redisClient, {connectRedis} from "@/infrastructure/redis/redis-client";
import app from "@/app";
import path from "path";
import dotenv from "dotenv";
import {execSync} from "child_process";

jest.setTimeout(30000)

dotenv.config({
    path: path.resolve(__dirname, '../../.env.test'),
    override: process.env.CI !== 'true'
})
const API_TOKEN = process.env.API_TOKEN

describe('Cart integration', () => {

    beforeAll(async () => {
        execSync('npx prisma migrate reset -f --skip-generate', {
            cwd: process.cwd(),
            stdio: 'inherit',
            env: {...process.env}
        })
        await connectRedis();
    })

    afterAll(async () => {
        if (redisClient.isOpen) await redisClient.quit();
        await prisma.$disconnect();
    });

    it('should add item to cart and retrieve it', async () => {
        // ADD ITEM
        const addRes = await request(app)
            .post('/api/v1/cart/items')
            .send({ customerId: 1, productId: 2, quantity: 5, unitPrice: 10 })
            .set('Authorization', `Bearer ${API_TOKEN}`);
        expect(addRes.status).toBe(201);
        const cart = addRes.body.data;
        expect(cart).toHaveProperty('items');
        expect(cart.items.length).toBeGreaterThanOrEqual(1);

        // GET CART
        const getRes = await request(app)
            .get('/api/v1/cart/customer/1/items')
            .set('Authorization', `Bearer ${API_TOKEN}`);
        expect(getRes.status).toBe(200);
        const saved = getRes.body.data;
        expect(saved.customerId).toBe(1);
        expect(Array.isArray(saved.items)).toBe(true);
    });
});
