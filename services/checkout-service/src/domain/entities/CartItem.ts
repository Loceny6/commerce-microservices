export class CartItem {
    constructor(
        public readonly productId: number,
        public readonly quantity: number,
        public readonly unitPrice: number
    ) {}

    get totalPrice() {
        return this.unitPrice*this.quantity;
    }
}
