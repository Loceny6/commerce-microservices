import request from 'supertest';
import {prisma} from "@/infrastructure/prisma/prisma-client";
import path from "path";
import dotenv from "dotenv";
import { StoreApiClient } from "@/infrastructure/http/StoreApiClient";
import { ProductApiClient } from "@/infrastructure/http/ProductApiClient";
import app from "@/app";
import {execSync} from "child_process";
jest.setTimeout(30000)

dotenv.config({
    path: path.resolve(__dirname, '../../.env.test'),
    override: process.env.CI !== 'true'
})

const API_TOKEN = process.env.API_TOKEN

describe('Stock integration', () => {
    beforeAll(async () => {
        jest.spyOn(StoreApiClient.prototype, 'exists').mockResolvedValue(true);
        jest.spyOn(ProductApiClient.prototype, 'exists').mockResolvedValue(true);
        execSync('npx prisma migrate reset -f --skip-generate', {
            cwd: process.cwd(),
            stdio: 'inherit',
            env: {...process.env}
        })
    });

    afterAll(async () => {
        jest.restoreAllMocks();
        await prisma.$disconnect();
    });

    it('should create, update and fetch stocks with pagination', async () => {
        // CREATE
        const createRes = await request(app)
            .post('/api/v1/stocks')
            .send({ productId: 1, storeId: 1, quantity: 50 })
            .set('Authorization', `Bearer ${API_TOKEN}`)
        expect(createRes.status).toBe(201);
        const created = createRes.body.data;
        expect(created.quantity).toBe(50);

        // UPDATE
        const updateRes = await request(app)
            .put(`/api/v1/stocks/stores/${created.storeId}/products/${created.productId}`)
            .send({ quantity: 75 })
            .set('Authorization', `Bearer ${API_TOKEN}`);
        expect(updateRes.status).toBe(200);
        expect(updateRes.body.data.quantity).toBe(75);

        // FETCH paginated
        const fetchRes = await request(app)
            .get('/api/v1/stocks/stores/1/stocks?page=1&size=10')
            .set('Authorization', `Bearer ${API_TOKEN}`);
        expect(fetchRes.status).toBe(200);
        const { stocks, totalItems } = fetchRes.body.data;
        expect(Array.isArray(stocks)).toBe(true);
        expect(totalItems).toBeGreaterThanOrEqual(1);
        expect(fetchRes.body.pagination.currentPage).toBe(1);
        expect(fetchRes.body.pagination.itemsByPage).toBe(10);
    });
});