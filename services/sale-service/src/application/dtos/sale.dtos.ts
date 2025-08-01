import { Sale } from "@/domain/entities/sale.ts";
export interface SaleDTO {
    userId: number,
    userType: string,
    storeId: number,
    createdAt?: Date,
    items: {
        productId: number
        quantity: number
        unitPrice: number
    }[],
    payment: {
        id?: number,
        amount: number,
        method: 'CASH' | 'CARD' ,
    }
}

export interface ListSalesResult {
    sales: Sale[]
    totalItems: number
}