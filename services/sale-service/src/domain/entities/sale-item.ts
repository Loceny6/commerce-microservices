export class SaleItem {
    constructor(
        public readonly id: number,
        public readonly saleId: number,
        public readonly productId: number,
        public readonly quantity: number,
        public readonly unitPrice: number
    ) {}
}
