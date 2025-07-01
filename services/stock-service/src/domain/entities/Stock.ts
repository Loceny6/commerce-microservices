export class Stock {
    constructor(
        public readonly id: number | null,
        public readonly productId: number,
        public readonly storeId: number,
        public quantity: number,
        public readonly createdAt: Date,
        public readonly updatedAt: Date
    ) {}
}