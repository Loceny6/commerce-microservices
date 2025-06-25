import {IProductRepository} from "@/domain/repositories/product.repository.ts";
import {Product} from "@/domain/entities/product.entity.ts";
import {CreateProductDTO, UpdateProductDTO} from "@/application/dtos/product.dtos.ts";

export const fakeProducts: Product[] = [
    new Product(1, 'A', 'Description A', 'Category A', 10),
    new Product(2, 'B', 'Description B', 'Category B', 20),
]
export const fakeTotal = 2
export const fakeCreateDTO: CreateProductDTO = { name: 'C', description:'Description C', category: 'Category C',  price: 30}
export const fakeProduct =   new Product(3, 'C', 'Description C', 'Category C', 30)
export const fakeUpdateDTO: UpdateProductDTO = {  name: 'Modifié' }
export const fakeUpdated = new Product(1, 'Modifié', 'Description C', 'Category C', 30)
export const MockProductRepository: jest.Mocked<IProductRepository> = {
    getById: jest.fn(),
    update: jest.fn().mockResolvedValue(fakeUpdated),
    save: jest.fn().mockResolvedValue(fakeProduct),
    findAll: jest.fn(),
    delete: jest.fn(),
    getMany: jest.fn().mockResolvedValue(fakeProducts),
    countAll: jest.fn().mockResolvedValue(fakeTotal),
}