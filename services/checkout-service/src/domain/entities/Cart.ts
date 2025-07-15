import { CartItem } from './CartItem.ts';

export class Cart {
    constructor(
        public readonly saleId: number,
        public readonly userId: number,
        public readonly userType: string,
        public readonly items: CartItem[],
        public readonly totalAmount: number,
        public readonly createdAt: Date = new Date()
    ) {}
}
