import request from 'supertest'
import app from '@/interfaces/http/server'
import dotenv from 'dotenv'
import redisClient from "@/infrastructure/redis/redis-client.ts";
import {prismaClient} from "@/infrastructure/prisma/prisma-client.ts";

dotenv.config()

const API_TOKEN = process.env.API_TOKEN

describe('GET /api/v1/reports/sale', () => {
    it('retourne un rapport consolidé des ventes pour une période donnée', async () => {
        const res = await request(app)
            .get('/api/v1/reports/sales?start=2025-06-01&end=2025-06-30&noCache=true')
            .set('Authorization', `Bearer ${API_TOKEN}`)

        expect(res.status).toBe(200)
        expect(res.body.data).toBeDefined()
        expect(res.body.data.totalSales).toBeGreaterThanOrEqual(0)
        expect(res.body.data.totalRevenue).toBeGreaterThanOrEqual(0)
    })

    it('retourne 400 si les dates sont manquantes ou invalides', async () => {
        const res = await request(app)
            .get('/api/v1/reports/sales')
            .set('Authorization', `Bearer ${API_TOKEN}`)

        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/`start` et `end` sont requis/i)
    })

    it('retourne 401 si token manquant ou invalide', async () => {
        const res = await request(app)
            .get('/api/v1/sales/report?start=2024-01-01&end=2024-12-31')

        expect(res.status).toBe(401)
        expect(res.body.error).toMatch(/token/i)
    })
})
afterAll(async () => {
    if (redisClient.isOpen) {
        await redisClient.quit();
    }
    prismaClient.$disconnect
});
