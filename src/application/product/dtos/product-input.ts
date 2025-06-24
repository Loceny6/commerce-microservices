export interface UpdateProductInput {
    productId: number
    name?: string
    description?: string
    price?: number,
    category?:string
    updatedAt?: Date
}

export interface CreateProductInput {
    name: string
    description: string
    price: number
    category: string
}