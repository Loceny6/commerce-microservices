export interface SaleDTO {
    userId: number,
    userType: string,
    storeId: number,
    paymentId?: number,
    createdAt?: Date,
    items: {
        productId: number
        quantity: number
        unitPrice: number
    }[]
}