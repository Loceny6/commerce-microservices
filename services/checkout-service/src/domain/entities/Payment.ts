export class Payment {
    constructor(
        public readonly amount: number,
        public readonly method: 'CASH' | 'CARD'
    ) {}
}
