import request from 'supertest';
import {prisma} from "@/infrastructure/prisma/prisma-client";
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
    })

    afterAll(async () => {
        await prisma.$disconnect();
    });

    it('should create a new customer', async () => {
        const payload = {email: 'alice@example.com', name: 'Alice', password: 'securepwd'};
        const res = await request(app)
            .post('/api/v1/customers')
            .send(payload)
            .set("Authorization", `Bearer ${API_TOKEN}`);
        expect(res.status).toBe(201);
        const cust = res.body.data;
        expect(cust.email).toBe('alice@example.com');
        expect(cust.id).toBeDefined();
    });
});