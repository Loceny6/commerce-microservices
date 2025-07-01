import {GetStocksByStoreUseCase} from '@/application/usecases/get-store-stock.usecase.ts';
import { IStockRepository } from '@/domain/repositories/IStockRepository';
import { Stock } from '@/domain/entities/Stock';
import {GetStockDTO} from "@/application/dtos/get-stock.dto.ts";

describe('GetStocksByStoreUseCase', () => {
    const stocks = [new Stock(1, 2, 5, 15, new Date(), new Date())];
    const mockRepo: Partial<IStockRepository> = {
        findByStore: jest.fn().mockResolvedValue({ stocks, totalItems: 1 }),
    };
    const uc = new GetStocksByStoreUseCase(mockRepo as IStockRepository);

    it('should return stocks and totalItems', async () => {
        const storeId = 5;
        const take = 10;
        const skip = 0;
        const result: GetStockDTO = await uc.execute(storeId, take, skip);
        expect(mockRepo.findByStore).toHaveBeenCalledWith(storeId, take, skip);
        expect(result.stocks).toEqual(stocks);
        expect(result.totalItems).toBe(1);
    });
});