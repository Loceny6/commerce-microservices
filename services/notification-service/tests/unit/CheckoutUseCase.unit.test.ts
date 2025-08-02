import { CheckoutUseCase } from '@/application/usecases/SendNotificationUseCase';
import { ICartRepository } from '@/domain/repositories/ICartRepository';
import { IStockRepository } from '@/domain/repositories/IStockRepository';
import { ISaleRepository } from '@/domain/repositories/ISaleRepository';
import { SaleDto } from "@/application/dtos/sale-dto.ts";
import { CartDTO } from "@/application/dtos/cart.dto.ts";

describe('CheckoutUseCase', () => {
    const dummyItems = [{ productId: 1, quantity: 2, unitPrice: 10 }];
    const dummyCart: CartDTO = {
        customerId: 1,
        items: dummyItems
    };

    const dummyPayment = { amount: 20, method: 'CASH' } as const;
    const mockCartRepo: Partial<ICartRepository> = {
        getCustomerCart: jest.fn().mockResolvedValue(dummyCart),
        clearCustomerCart: jest.fn().mockResolvedValue(undefined),
    };
    const mockStockRepo: Partial<IStockRepository> = {
        getAvailable: jest.fn().mockResolvedValue(5),
    };

    const createdSale: SaleDto = {
        userId: 1,
        storeId: 1,
        userType: "CUSTOMER",
        items: dummyItems,
        payment: dummyPayment
    }
    const mockSaleRepo: Partial<ISaleRepository> = {
        createSale: jest.fn().mockResolvedValue(createdSale),
    };

    const uc = new CheckoutUseCase(
        mockCartRepo as ICartRepository,
        mockStockRepo as IStockRepository,
        mockSaleRepo as ISaleRepository
    );

    it('should process checkout successfully', async () => {
        const result = await uc.execute(1);
        expect(mockCartRepo.getCustomerCart).toHaveBeenCalledWith(1);
        expect(mockStockRepo.getAvailable).toHaveBeenCalledWith(1, 1);
        expect(mockCartRepo.clearCustomerCart).toHaveBeenCalledWith(1);
        expect(mockSaleRepo.createSale).toHaveBeenCalled();
        expect(result).toBe(createdSale);
    });

    it('should throw if cart is empty', async () => {
        (mockCartRepo.getCustomerCart as jest.Mock).mockResolvedValueOnce({
            customerId: 1,
            items: []
        });
        await expect(uc.execute(1)).rejects.toThrow('Panier vide');
    });

    it('should throw if stock insufficient', async () => {
        (mockCartRepo.getCustomerCart as jest.Mock).mockResolvedValueOnce(dummyCart);
        (mockStockRepo.getAvailable as jest.Mock).mockResolvedValueOnce(1);
        await expect(uc.execute(1)).rejects.toThrow('Stock insuffisant');
    });
});