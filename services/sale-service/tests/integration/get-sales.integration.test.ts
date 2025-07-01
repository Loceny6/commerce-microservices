import path from 'path'
import dotenv from 'dotenv'
import {execSync} from 'child_process'
import request from 'supertest'
import app from '@/app'
import {prismaClient} from "@/infrastructure/prisma/prisma-client.ts";

jest.setTimeout(30000)

dotenv.config({
    path: path.resolve(__dirname, '../../.env.test'),
    override: true
})

const API_TOKEN = process.env.API_TOKEN

describe('Sales Service Integration', () => {

    beforeAll(async () => {
        execSync('npx prisma migrate reset -f --skip-generate', {
            cwd: process.cwd(),
            stdio: 'inherit',
            env: {...process.env}
        })

        await prismaClient.sale.create({
            data: {
                userId: 1,
                userType: 'customer',
                storeId: 1,
                total: 30,
                items: {
                    create: [
                        {productId: 10, quantity: 1, unitPrice: 10},
                        {productId: 11, quantity: 2, unitPrice: 10}
                    ]
                },
                payment: {
                    create: {paidAmount: 30, method: 'CARD'}
                }
            }
        })
    })

    afterAll(async () => {
        await prismaClient.$disconnect()
    })

    it('GET /sales returns loaded sales', async () => {
        const res = await request(app)
            .get('/api/v1/sales?page=1&size=10')
            .set('Authorization', `Bearer ${API_TOKEN}`)
        expect(res.status).toBe(200)
        expect(res.body.data.length).toBe(1)
        expect(res.body.pagination).toMatchObject({
            totalItems: 1,
            itemsByPage: 10,
            currentPage: 1,
            totalPages: 1,
            nextPage: null,
            previousPage: null
        })
    })
})
