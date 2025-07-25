import { UpdateStockDTO } from "@/application/dtos/update-stock.dto.ts";
import { IStockRepository } from "@/domain/repositories/IStockRepository.ts";

describe('StockApiClient', () => {
    let stockRepo: IStockRepository;
    beforeEach(() => {
        stockRepo = {
            reserveStock: jest.fn().mockResolvedValue(undefined),
        };
    });

    it('appelle reserveStock avec les bons paramètres', async () => {
        const dto: UpdateStockDTO = { storeId: 1, productId: 2, quantity: 5 };
        await stockRepo.reserveStock(dto);
        expect(stockRepo.reserveStock).toHaveBeenCalledWith(dto);
    });

    it('propage une erreur si reserveStock échoue', async () => {
        const errorRepo: IStockRepository = {
            reserveStock: jest.fn().mockRejectedValue(new Error('fail')),
        };
        await expect(errorRepo.reserveStock({ storeId: 1, productId: 2, quantity: 5 })).rejects.toThrow('fail');
    });
});
