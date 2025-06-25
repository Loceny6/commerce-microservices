export class ReturnedItem {
    constructor(
        public readonly id: number,
        public readonly saleItemId: number,
        public readonly quantity: number,
        public readonly returnId: number | null
    ) {}
}
