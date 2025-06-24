import { generateSalesReport } from '@/application/report/generate-sales-report.ts'
import { ISaleRepository } from '@/domains/sale/sale.repository'
import { Sale } from '@/domains/sale/sale.entity'

describe('generateSalesReport', () => {
    const startDate = new Date('2025-06-01')
    const endDate = new Date('2025-06-30')

    const mockRepo: ISaleRepository = {
        getSalesBetween: jest.fn(),
    }

    it('calcule correctement les totaux', async () => {
        const fakeSales: Sale[] = [
            {
                id: 1,
                date: startDate,
                storeId: 1,
                total: 50,
                items: [
                    {
                        id: 1,
                        productId: 1,
                        price: 5,
                        quantity: 2,
                        product: {
                            id: 1,
                            name: 'Café',
                            price: 5,
                        },
                    },
                    {
                        id: 2,
                        productId: 2,
                        price: 10,
                        quantity: 1,
                        product: {
                            id: 2,
                            name: 'Thé',
                            price: 10,
                        },
                    },
                ],
            },
            {
                id: 2,
                date: startDate,
                storeId: 1,
                total: 100,
                items: [
                    {
                        id: 3,
                        productId: 1,
                        price: 5,
                        quantity: 10,
                        product: {
                            id: 1,
                            name: 'Café',
                            price: 5,
                        },
                    },
                ],
            },
        ]

        mockRepo.getSalesBetween = jest.fn().mockResolvedValue(fakeSales)

        const result = await generateSalesReport( startDate, endDate,mockRepo,)

        expect(result.totalSales).toBe(2)
        expect(result.totalRevenue).toBe(5 * 2 + 10 + 5 * 10)
        expect(result.topProducts[0].productId).toBe(1)
        expect(result.topProducts[0].quantity).toBe(12)
        expect(result.topProducts[0].revenue).toBe(60)
    })

    it('retourne des totaux à zéro s’il n’y a pas de ventes', async () => {
        mockRepo.getSalesBetween = jest.fn().mockResolvedValue([])

        const result = await generateSalesReport(startDate, endDate, mockRepo)

        expect(result.totalSales).toBe(0)
        expect(result.totalRevenue).toBe(0)
        expect(result.topProducts.length).toBe(0)
    })
})
