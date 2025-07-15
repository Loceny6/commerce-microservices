import { SaleItem } from './sale-item.ts'
import { Payment } from './payment.ts'
import { SaleReturn } from './sale-return.ts'

export class Sale {
    constructor(
        public readonly id: number,
        public readonly userType: string,
        public readonly createdAt: Date,
        public readonly userId: number,
        public readonly total: number,
        public readonly storeId: number,
        public readonly items: SaleItem[],
        public readonly payment?: Payment | null,
        public readonly saleReturn?: SaleReturn | null
    ) {}
}
