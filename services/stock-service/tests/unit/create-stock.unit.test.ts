import {CreateStockUseCase} from '@/application/usecases/create-stock.usecase';
import {IStockRepository} from '@/domain/repositories/IStockRepository';
import {Stock} from '@/domain/entities/Stock';
import {IStoreRepository} from "@/domain/repositories/IStoreRepository.ts";
import {IProductRepository} from "@/domain/repositories/IProductRepository.ts";

describe('CreateStockUseCase', () => {
    const mockRepo: Partial<IStockRepository> = {
        create: jest.fn().mockResolvedValue(new Stock(1, 2, 3, 10, new Date(), new Date())),
    };
    const mockStoreRepo: IStoreRepository = {
        exists: jest.fn().mockResolvedValue(true),
    };
    const mockProductRepo: IStoreRepository = {
        exists: jest.fn().mockResolvedValue(true),
    };
    const uc = new CreateStockUseCase(mockRepo as IStockRepository, mockStoreRepo as IStoreRepository, mockProductRepo as IProductRepository);

    it('should create a stock and return it', async () => {
        const result = await uc.execute({productId: 2, storeId: 3, quantity: 10});
        expect(mockRepo.create).toHaveBeenCalledWith({productId: 2, storeId: 3, quantity: 10});
        expect(result).toBeInstanceOf(Stock);
        expect(result.id).toBe(1);
    });
});