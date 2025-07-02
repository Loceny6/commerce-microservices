import { SaleItem } from './SaleItem';

export class Sale {
    constructor(
        public readonly saleId: number,
        public readonly userId: number,
        public readonly userType: string,
        public readonly items: SaleItem[],
        public readonly totalAmount: number,
        public readonly createdAt: Date = new Date()
    ) {}
}
