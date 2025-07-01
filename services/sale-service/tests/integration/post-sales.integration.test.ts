import path from 'path'
import dotenv from 'dotenv'
import {execSync} from 'child_process'
import request from 'supertest'
import app from '@/app'
import {prismaClient} from "@/infrastructure/prisma/prisma-client.ts";
import {CreateSaleDTO} from "@/application/dtos/sale.dtos.ts";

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

    })

    afterAll(async () => {
        await prismaClient.$disconnect()
    })

    it('POST /sales creates a new sale', async () => {
        const payload : CreateSaleDTO = {
            userId: 2,
            userType: 'customer',
            storeId: 1,
            items: [{productId: 20, quantity: 3, unitPrice: 5}],
            payment: {amount: 15, method: 'CASH'}
        }
        const res = await request(app)
            .post('/api/v1/sales')
            .send(payload)
            .set('Authorization', `Bearer ${API_TOKEN}`)
        expect(res.status).toBe(201)
        expect(res.body.data).toMatchObject({
            userId: 2,
            storeId: 1,
            total: 15
        })
        const created = await prismaClient.sale.findUnique({
            where: {id: res.body.data.id},
            include: {items: true, payment: true}
        })
        expect(created).not.toBeNull()
        expect(created?.items).toHaveLength(1)
        expect(created?.payment?.method).toBe('CASH')
    })
})
