export interface SaleDTO {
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