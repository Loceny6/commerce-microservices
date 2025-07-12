export class CartItem {
    constructor(
        public readonly id: number | null,
        public readonly cartId: number,
        public readonly productId: number,
        public quantity: number,
        public unitPrice: number
    ) {}
}