import { UpdateStockUseCase } from '@/application/usecases/update-stock.usecase';
import { IStockRepository } from '@/domain/repositories/IStockRepository';
import { Stock } from '@/domain/entities/Stock';

describe('UpdateStockQuantityUseCase', () => {
    const mockRepo: Partial<IStockRepository> = {
        updateQuantity: jest.fn().mockResolvedValue(new Stock(1, 2, 3, 20, new Date(), new Date())),
    };
    const uc = new UpdateStockUseCase(mockRepo as IStockRepository);

    it('should update quantity and return the stock', async () => {
        const result = await uc.execute({ storeId: 1, productId:1, quantity: 20 });
        expect(mockRepo.updateQuantity).toHaveBeenCalledWith({"productId": 1, "quantity": 20, "storeId": 1});
        expect(result.quantity).toBe(20);
    });
});