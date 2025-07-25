import { IStockRepository } from '@/domain/repositories/IStockRepository';
import { Stock } from '@/domain/entities/Stock';

describe('StockRepository reserveStock & releaseStock', () => {
    let repo: IStockRepository;
    let errorRepo: IStockRepository;
    beforeEach(() => {
        repo = {
            reserveStock: jest.fn().mockResolvedValue(new Stock(1, 2, 3, 5, new Date(), new Date())),
            releaseStock: jest.fn().mockResolvedValue(new Stock(1, 2, 3, 10, new Date(), new Date())),
        } as any;
        errorRepo = {
            reserveStock: jest.fn().mockRejectedValue(new Error('fail')),
            releaseStock: jest.fn().mockRejectedValue(new Error('fail')),
        } as any;
    });

    it('reserveStock réserve le stock et retourne le stock mis à jour', async () => {
        const result = await repo.reserveStock(2, 3, 5);
        expect(repo.reserveStock).toHaveBeenCalledWith(2, 3, 5);
        expect(result).toBeInstanceOf(Stock);
        expect(result.quantity).toBe(5);
    });

    it('releaseStock libère le stock et retourne le stock mis à jour', async () => {
        const result = await repo.releaseStock(2, 3, 5);
        expect(repo.releaseStock).toHaveBeenCalledWith(2, 3, 5);
        expect(result).toBeInstanceOf(Stock);
        expect(result.quantity).toBe(10);
    });

    it('propage une erreur si reserveStock échoue', async () => {

        await expect(errorRepo.reserveStock(2, 3, 5)).rejects.toThrow('fail');
        expect(repo.releaseStock).not.toHaveBeenCalledWith(2, 3, 5);

    });

    it('propage une erreur si releaseStock échoue', async () => {
        await expect(errorRepo.releaseStock(2, 3, 5)).rejects.toThrow('fail');
        expect(repo.reserveStock).not.toHaveBeenCalledWith(2, 3, 5);

    });
});
