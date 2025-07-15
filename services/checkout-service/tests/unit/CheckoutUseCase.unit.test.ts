import { CheckoutUseCase } from '@/application/usecases/CheckoutUseCase';
import { ICartRepository } from '@/domain/repositories/ICartRepository';
import { IStockRepository } from '@/domain/repositories/IStockRepository';
import { ISaleRepository } from '@/domain/repositories/ISaleRepository';
import { CartItem } from '@/domain/entities/CartItem.ts';
import { Cart } from '@/domain/entities/Cart.ts';

describe('CheckoutUseCase', () => {
    const dummyItems = [new CartItem(1, 2, 10)];
    const mockCartRepo: Partial<ICartRepository> = {
        getItems: jest.fn().mockResolvedValue(dummyItems),
        clearCart: jest.fn().mockResolvedValue(undefined),
    };
    const mockStockRepo: Partial<IStockRepository> = {
        getAvailable: jest.fn().mockResolvedValue(5),
        updateStock: jest.fn().mockResolvedValue(undefined),
    };
    const createdSale = new Cart(
        1,
        42,
        'customer',
        dummyItems,
        20,
        new Date()
    );
    const mockSaleRepo: Partial<ISaleRepository> = {
        createSale: jest.fn().mockResolvedValue(createdSale),
    };

    const uc = new CheckoutUseCase(
        mockCartRepo as ICartRepository,
        mockStockRepo as IStockRepository,
        mockSaleRepo as ISaleRepository
    );

    it('should process checkout successfully', async () => {
        const result = await uc.execute(42);
        expect(mockCartRepo.getItems).toHaveBeenCalledWith(42);
        expect(mockStockRepo.getAvailable).toHaveBeenCalledWith(1);
        expect(mockStockRepo.updateStock).toHaveBeenCalledWith({"productId": 1, "quantity": 2, "storeId": 0});
        expect(mockCartRepo.clearCart).toHaveBeenCalledWith(42);
        expect(mockSaleRepo.createSale).toHaveBeenCalled();
        expect(result).toBe(createdSale);
    });

    it('should throw if cart is empty', async () => {
        (mockCartRepo.getItems as jest.Mock).mockResolvedValueOnce([]);
        await expect(uc.execute(42)).rejects.toThrow('Panier vide');
    });

    it('should throw if stock insufficient', async () => {
        (mockCartRepo.getItems as jest.Mock).mockResolvedValueOnce(dummyItems);
        (mockStockRepo.getAvailable as jest.Mock).mockResolvedValueOnce(1);
        await expect(uc.execute(42)).rejects.toThrow('Stock insuffisant');
    });
});