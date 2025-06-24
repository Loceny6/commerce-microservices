import request from 'supertest'
import app from '../../backend/server.ts'
import * as storeService from '../../backend/services/store.service'
import dotenv from "dotenv";

dotenv.config()
const API_TOKEN = process.env.API_TOKEN

jest.mock('../../backend/services/store.service')

const mockedService = storeService as jest.Mocked<typeof storeService>

describe('UC2 - Stock d’un magasin', () => {
    it('retourne le stock avec succès', async () => {
        mockedService.getStoreStockByStoreId.mockResolvedValue({
            totalItems: 1,
            data: [
                {
                    id: 62,
                    quantity: 54,
                    storeId: 5,
                    productId: 37,
                    product: {
                        id: 37,
                        name: "Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops",
                        price: 109.95,
                        category: "men's clothing"
                    }
                },
            ]
        })


        const res = await request(app).get('/api/v1/stores/1/stock?page=1&size=10').set("Authorization", `Bearer ${API_TOKEN}`);

        expect(res.status).toBe(200)
        expect(res.body.status).toBe(200)
        expect(res.body.data.length).toBeGreaterThan(0)
        expect(res.body.data[0].product.name).toBe("Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops")
        expect(res.body.pagination).toBeDefined()
        expect(res.body.pagination.totalItems).toBe(1)
    })

    it('retourne 404 si aucun stock trouvé', async () => {
        mockedService.getStoreStockByStoreId.mockResolvedValue({totalItems: 0, data: []})

        const res = await request(app).get('/api/v1/stores/1/stock').set("Authorization", `Bearer ${API_TOKEN}`);

        expect(res.status).toBe(404)
        expect(res.body.message).toMatch(/Aucun stock trouvé pour ce magasin./i)
    })

    it('retourne 400 si l’ID magasin est invalide', async () => {
        const res = await request(app).get('/api/v1/stores/abc/stock').set("Authorization", `Bearer ${API_TOKEN}`);

        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/invalide/i)
    })

    it('retourne 500 si le service échoue', async () => {
        mockedService.getStoreStockByStoreId.mockRejectedValue(new Error('DB error'))

        const res = await request(app).get('/api/v1/stores/1/stock').set("Authorization", `Bearer ${API_TOKEN}`);

        expect(res.status).toBe(500)
        expect(res.body.error).toMatch(/DB error/)
    })
    it('retourne 404 si pas autorisé', async () => {
        const res = await request(app).get('/api/v1/stores/1/stock')
        expect(res.status).toBe(404)
        expect(res.body.error).toMatch(/Token invalide/)
    })
})

describe('UC3 - Performances globales des magasins', () => {
    it('retourne les performances paginées avec succès', async () => {
        mockedService.getStorePerformances.mockResolvedValue([
            {
                storeId: 1,
                storeName: 'Magasin A',
                totalSales: 10,
                totalRevenue: 2500,
                totalStock: 180
            }
        ])
        mockedService.countStores.mockResolvedValue(1)

        const res = await request(app).get('/api/v1/stores/performance?page=1&size=10').set("Authorization", `Bearer ${API_TOKEN}`);

        expect(res.status).toBe(200)
        expect(res.body.data[0].storeName).toBe('Magasin A')
        expect(res.body.pagination.totalItems).toBe(1)
        expect(res.body.pagination.currentPage).toBe(1)
    })

    it('retourne une erreur 500 si le service échoue', async () => {
        mockedService.getStorePerformances.mockRejectedValue(new Error('DB error'))
        mockedService.countStores.mockResolvedValue(0)

        const res = await request(app).get('/api/v1/stores/performance?page=1&size=10').set("Authorization", `Bearer ${API_TOKEN}`);

        expect(res.status).toBe(500)
        expect(res.body.error).toMatch(/DB error/i)
    })
    it('retourne 404 si pas autorisé', async () => {
        const res = await request(app).get('/api/v1/stores/performance?page=1&size=10')
        expect(res.status).toBe(404)
        expect(res.body.error).toMatch(/Token invalide/)
    })
})
