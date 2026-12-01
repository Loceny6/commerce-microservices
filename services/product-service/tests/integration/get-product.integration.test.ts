/* eslint-disable @typescript-eslint/no-explicit-any */
import request from 'supertest'
import express from 'express'
import {execSync} from 'child_process'
import {prismaClient} from '@/infrastructure/prisma/prisma-client'
import productRoutes from '@/interface/routes/product.routes'
import path from 'path'
import dotenv from 'dotenv'
jest.setTimeout(30000)
dotenv.config({
    path: path.resolve(__dirname, '../../.env.test'),
    override: process.env.CI !== 'true',
})

describe('GET /products', () => {
    const app = express().use(express.json()).use('/products', productRoutes)
    beforeAll(async () => {
        execSync(
            'npx prisma db push --force-reset --skip-generate', {
                stdio: 'inherit',
                cwd: process.cwd(),
                env: {...process.env},
            })
        await prismaClient.product.createMany({
            data: [
                {name: 'Produit A', price: 10.0, description: 'Desc A', category: 'Cat1'},
                {name: 'Produit B', price: 20.0, description: 'Desc B', category: 'Cat2'},
                {name: 'Produit C', price: 30.0, description: 'Desc C', category: 'Cat1'},
            ],
        })
    })

    afterAll(async () => {
        await prismaClient.$disconnect()
    })

    it('renvoie tous les produits avec pagination par défaut', async () => {
        const res = await request(app).get('/products')
        expect(res.status).toBe(200)

        // Structure de la réponse
        expect(res.body).toMatchObject({
            path: '/products',
            status: 200,
            success: true,
            data: expect.any(Array),
            pagination: {
                totalItems: 3,
                itemsByPage: 10,
                currentPage: 1,
                totalPages: 1,
                nextPage: null,
                previousPage: null,
            },
    })

    // Contenu exact
    const names = (res.body.data as any[]).map(p => p.name).sort()
    expect(names).toEqual(['Produit A', 'Produit B', 'Produit C'])
})

it('gère la pagination correctement', async () => {
    const res = await request(app).get('/products?page=2&size=2')
    expect(res.status).toBe(200)
    expect(res.body.pagination).toMatchObject({
        totalItems: 3,
        itemsByPage: 2,
        currentPage: 2,
        totalPages: 2,
        nextPage: null,
        previousPage: 1,
    })
    expect(res.body.data.length).toBe(1)
})
})
