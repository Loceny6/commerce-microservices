import { GetCartUseCase } from '@/application/usecases/CompensateOrderUseCase';
import { ICartRepository } from '@/domain/repositories/ICartRepository';
import { Cart } from '@/domain/entities/Cart';
import { CartItem } from '@/domain/entities/CartItem';

describe('GetCartUseCase', () => {
    const mockCart = new Cart(1, 1, [new CartItem(1, 1, 2, 3)], new Date(), new Date());
    const mockRepo: Partial<ICartRepository> = {
        getByCustomer: jest.fn().mockResolvedValue(mockCart),
    };
    const uc = new GetCartUseCase(mockRepo as ICartRepository);

    it('should return cart for given customer', async () => {
        const result: Cart = await uc.execute(1);
        expect(mockRepo.getByCustomer).toHaveBeenCalledWith(1);
        expect(result).toBeInstanceOf(Cart);
        expect(result.customerId).toBe(1);
    });
});