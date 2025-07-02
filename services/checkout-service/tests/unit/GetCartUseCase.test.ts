import { GetCartUseCase } from '@/application/usecases/GetCartUseCase';
import { IOrderRepository } from '@/domain/repositories/IOrderRepository.ts';
import { Order } from '@/domain/entities/Order.ts';
import { OrderItem } from '@/domain/entities/OrderItem.ts';

describe('GetCartUseCase', () => {
    const mockCart = new Order(1, 1, [new OrderItem(1, 1, 2, 3)], new Date(), new Date());
    const mockRepo: Partial<IOrderRepository> = {
        getByCustomer: jest.fn().mockResolvedValue(mockCart),
    };
    const uc = new GetCartUseCase(mockRepo as IOrderRepository);

    it('should return cart for given customer', async () => {
        const result: Order = await uc.execute(1);
        expect(mockRepo.getByCustomer).toHaveBeenCalledWith(1);
        expect(result).toBeInstanceOf(Order);
        expect(result.customerId).toBe(1);
    });
});