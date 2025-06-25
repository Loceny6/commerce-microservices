export class Payment {
    constructor(
        public readonly id: number,
        public readonly saleId: number,
        public readonly amount: number,
        public readonly method: 'CASH' | 'CARD'
    ) {}
}
