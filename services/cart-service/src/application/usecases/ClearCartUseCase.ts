import { ICartRepository } from '@/domain/repositories/ICartRepository';
export class GetCartUseCase {
    constructor(private repo: ICartRepository) {}
    async execute(customerId: number) {
        return this.repo.clearCustomerCart(customerId);
    }
}