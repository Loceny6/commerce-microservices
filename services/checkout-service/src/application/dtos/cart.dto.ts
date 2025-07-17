export interface CartDTO {
    customerId: number;
    items: { productId: number; quantity: number; unitPrice: number }[]
}