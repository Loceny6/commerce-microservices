import request from 'supertest';
import app from "@/app.ts";
import path from "path";
import dotenv from "dotenv";
import {execSync} from "child_process";

jest.setTimeout(30000)

describe('Order integration', () => {
    it('should add item to cart and retrieve it', async () => {
        const addRes = await request(app)
            .post('/api/v1/cart/items')
            .send({customerId: 1, productId: 2, quantity: 5})
        expect(addRes.status).toBe(201);
        const cart = addRes.body.data;
        expect(cart).toHaveProperty('items');
        expect(cart.items.length).toBeGreaterThanOrEqual(1);

    })
});