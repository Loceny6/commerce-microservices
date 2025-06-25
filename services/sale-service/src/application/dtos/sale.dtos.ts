import {Sale} from "@/domain/entities/sale.ts";

export interface CreateSaleDTO {
    userId: number,
    userType: string,
    storeId: number
    items: {
        productId: number
        quantity: number
        unitPrice: number
    }[]
    payment: {
        amount: number
        method: 'CASH' | 'CARD'
    }
}
export interface ListSalesResult {
    sales: Sale[]
    totalItems: number
}