import {CartItem} from "@/domain/entities/CartItem.ts";

export class Cart {
    constructor(
        public readonly id: number | null,
        public readonly customerId: number,
        public items: CartItem[],
        public readonly createAt: Date,
        public readonly updatedAt: Date
    ) {}
}