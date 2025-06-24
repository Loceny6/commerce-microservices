import request from 'supertest'
import app from '@/interfaces/http/server'
import {prismaClient} from "@/infrastructure/prisma/prisma-client.ts";
import dotenv from "dotenv";
import redisClient from "@/infrastructure/redis/redis-client.ts";

dotenv.config()
const API_TOKEN = process.env.API_TOKEN
describe('PUT /api/v1/products/:id', () => {
    let productId: number
    beforeAll(async () => {
        const p = await prismaClient.product.create({
            data: {
                name: 'Original',
                price: 10,
                description: 'desc',
            }
        })
        productId = p.id
    })

    afterAll(async () => {
        await prismaClient.$disconnect()
    })

    it('met à jour un produit existant', async () => {
        const res = await request(app)
            .put(`/api/v1/products/${productId}`)
            .send({name: 'Mis à jour'})
            .set("Authorization", `Bearer ${API_TOKEN}`)


        expect(res.status).toBe(200)
        expect(res.body.data.name).toBe('Mis à jour')
    })

    it('retourne 404 si produit inexistant', async () => {
        const res = await request(app)
            .put(`/api/v1/products/99999`)
            .send({name: 'Test'}).
            set("Authorization", `Bearer ${API_TOKEN}`)
        expect(res.status).toBe(404)
    })

    it('retourne 401 si pas autorisé', async () => {
        const res = await request(app).put('/api/v1/products/1');
        expect(res.status).toBe(401)
        expect(res.body.error).toMatch(/Token invalide/)
    })
})
afterAll(async () => {
    if (redisClient.isOpen) {
        await redisClient.quit();
    }
    prismaClient.$disconnect
});