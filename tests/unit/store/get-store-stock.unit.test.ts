// tests/unit/store/get-store-stocks.unit.test.ts

import { getStoreStocksByStoreId } from '@/application/store/get-store-stocks';

describe('getStoreStocksByStoreId', () => {
    const mockRepo = {
        update: jest.fn(),
        findById: jest.fn(),
        findStoreStocksByStoreId: jest.fn(),
        getStoresPerformance: jest.fn(),
        countStoresByType: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retourne les stocks paginés d’un magasin existant', async () => {
        const storeId = 1;
        const skip = 0;
        const take = 10;


        mockRepo.findStoreStocksByStoreId.mockResolvedValue([
            { productId: 1, productName: 'Tournevis', quantity: 42 },
            { productId: 2, productName: 'Marteau', quantity: 15 },
        ]);
        mockRepo.countStoresByType.mockResolvedValue(2);

        const result = await getStoreStocksByStoreId(storeId, skip, take, mockRepo);

        expect(mockRepo.findStoreStocksByStoreId).toHaveBeenCalledWith(storeId, skip, take);
        expect(mockRepo.countStoresByType).toHaveBeenCalledWith("REGULAR");

        expect(result).toEqual({
            totalItems: 2,
            data: [
                { productId: 1, productName: 'Tournevis', quantity: 42 },
                { productId: 2, productName: 'Marteau', quantity: 15 },
            ],
        });
    });

});
