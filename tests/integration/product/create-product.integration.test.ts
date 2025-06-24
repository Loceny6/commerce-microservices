import request from 'supertest'
import app from '@/interfaces/http/server'
import dotenv from "dotenv";
import {Product} from "@/domains/product/product.entity.ts";
import redisClient from "@/infrastructure/redis/redis-client.ts";
import {prismaClient} from "@/infrastructure/prisma/prisma-client.ts";

dotenv.config()
const API_TOKEN = process.env.API_TOKEN
describe('POST /api/v1/products/create', () => {

    it('ajout un nouveau produit ', async () => {
        const product = new Product(null, 'nouveau produit', 'description nouveau produit', 'Category', 20.9)
        const res = await request(app)
            .post(`/api/v1/products/create`)
            .send(product)
            .set("Authorization", `Bearer ${API_TOKEN}`)
        expect(res.status).toBe(200)
        expect(res.body.message).toMatch(/Produit ajouté/i)
    });

    it('retourne 400 si champs manquant', async () => {
        const product = new Product(null, 'nouveau produit', null, 'Category', 20.9)
        const res = await request(app)
            .post(`/api/v1/products/create`)
            .send(product)
            .set("Authorization", `Bearer ${API_TOKEN}`)
        expect(res.status).toBe(400)
    })

    it('retourne 401 si pas autorisé', async () => {
        const res = await request(app).post('/api/v1/products/create');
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