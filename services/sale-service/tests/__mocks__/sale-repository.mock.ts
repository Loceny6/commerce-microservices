import {Sale} from "@/domain/entities/sale.ts";
import {SaleItem} from "@/domain/entities/sale-item.ts";
import {Payment} from "@/domain/entities/payment.ts";
import {ISaleRepository} from "@/domain/repositories/sale.repository.ts";


export const fakeTotal = 2
export const fakeSale = new Sale(
    1,
    'customer',
    new Date('2025-06-01'),
    42,
    100,
    7,
    [new SaleItem(10, 1, 5, 2, 20)],
    new Payment(11, 1, 100, 'CARD'),
    null
)
export const MockProductRepository: jest.Mocked<ISaleRepository> = {
    getById: jest.fn(),
    // update: jest.fn(),
    create: jest.fn(),
    findAll: jest.fn(),
    delete: jest.fn(),
    getBetweenDates: jest.fn(),
    getMany: jest.fn().mockResolvedValue({ sales: [fakeSale], totalItems: fakeTotal }),
    // countAll: jest.fn().mockResolvedValue(fakeTotal),
}