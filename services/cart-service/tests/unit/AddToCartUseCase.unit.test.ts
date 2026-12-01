import { AddToCartUseCase } from '@/application/usecases/AddToCartUseCase';
import { ICartRepository } from '@/domain/repositories/ICartRepository';
import { Cart } from '@/domain/entities/Cart';
import { CartItem } from '@/domain/entities/CartItem';

describe('AddToCartUseCase', () => {
    const mockCart = new Cart(1, 1, [new CartItem(1, 1, 2, 3, 10)],new Date(), new Date());
    const mockRepo: Partial<ICartRepository> = {
        addItem: jest.fn().mockResolvedValue(mockCart),
    };
    const uc = new AddToCartUseCase(mockRepo as ICartRepository);

    it('should add item to cart and return updated cart', async () => {
        const result: Cart = await uc.execute({ customerId: 1, productId: 2, quantity: 3, unitPrice: 10 });
        expect(mockRepo.addItem).toHaveBeenCalledWith({ customerId: 1, productId: 2, quantity: 3, unitPrice: 10 });
        expect(result).toBeInstanceOf(Cart);
        expect(result.items).toHaveLength(1);
    });
});