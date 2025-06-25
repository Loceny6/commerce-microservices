import {IProductRepository} from "@/domain/repositories/product.repository.ts";
import {Product} from "@/domain/entities/product.entity.ts";

export const fakeProducts: Product[] = [
    new Product(1, 'A', 'Description A', 'Category A', 10),
    new Product(2, 'B', 'Description B', 'Category B', 20),
]
export const fakeTotal = 2
export const MockProductRepository: jest.Mocked<IProductRepository> = {
    getById: jest.fn(),
    update: jest.fn(),
    save: jest.fn(),
    findAll: jest.fn(),
    delete: jest.fn(),
    getMany: jest.fn().mockResolvedValue(fakeProducts),
    countAll: jest.fn().mockResolvedValue(fakeTotal),
}