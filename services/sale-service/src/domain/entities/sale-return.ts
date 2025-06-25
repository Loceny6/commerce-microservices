import { ReturnedItem } from './returned-item.ts'

export class SaleReturn {
    constructor(
        public readonly id: number,
        public readonly saleId: number,
        public readonly date: Date,
        public readonly items: ReturnedItem[]
    ) {}
}
