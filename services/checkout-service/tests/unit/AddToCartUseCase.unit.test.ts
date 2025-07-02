import { AddToCartUseCase } from '@/application/usecases/AddToCartUseCase';
import { IOrderRepository } from '@/domain/repositories/IOrderRepository.ts';
import { Order } from '@/domain/entities/Order.ts';
import { OrderItem } from '@/domain/entities/OrderItem.ts';

describe('AddToCartUseCase', () => {
    const mockCart = new Order(1, 1, [new OrderItem(1, 1, 2, 3)],new Date(), new Date());
    const mockRepo: Partial<IOrderRepository> = {
        addItem: jest.fn().mockResolvedValue(mockCart),
    };
    const uc = new AddToCartUseCase(mockRepo as IOrderRepository);

    it('should add item to cart and return updated cart', async () => {
        const result: Order = await uc.execute({ customerId: 1, productId: 2, quantity: 3 });
        expect(mockRepo.addItem).toHaveBeenCalledWith({ customerId: 1, productId: 2, quantity: 3 });
        expect(result).toBeInstanceOf(Order);
        expect(result.items).toHaveLength(1);
    });
});