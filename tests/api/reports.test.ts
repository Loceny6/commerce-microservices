import request from 'supertest'
import app from '../../backend/server.ts'
import * as reportService from '../../backend/services/report.service'
import dotenv from "dotenv";

dotenv.config()
const API_TOKEN = process.env.API_TOKEN
jest.mock('../../backend/services/report.service')

const mockedService = reportService as jest.Mocked<typeof reportService>

describe('UC1 - Rapport des ventes', () => {
    it('devrait retourner 200 avec données si tout est OK', async () => {
        mockedService.generateSalesReport.mockResolvedValue({
            totalRevenue: 2000,
            totalSales: 5,
            topProducts: [
                {productId: 1, name: 'Café', quantity: 12, revenue: 100.5},
            ],
        })

        const res = await request(app).get(
            '/api/v1/reports/sales?start=2025-06-01&end=2025-06-10&page=1&size=5'
        ).set("Authorization", `Bearer ${API_TOKEN}`);

        expect(res.status).toBe(200)
        expect(res.body.status).toBe(200)
        expect(res.body.data.totalRevenue).toBe(2000)
        expect(res.body.data.topProducts.length).toBeGreaterThan(0)
    })

    it('retourne 400 si date manquante', async () => {
        const res = await request(app).get('/api/v1/reports/sales').set("Authorization", `Bearer ${API_TOKEN}`);
        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/start.*end/)
    })
    it('retourne 404 si pas autorisé', async () => {
        const res = await request(app).get('/api/v1/reports/sales');
        expect(res.status).toBe(404)
        expect(res.body.error).toMatch(/Token invalide/)
    })
})
