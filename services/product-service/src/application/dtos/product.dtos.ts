export interface UpdateProductDTO {
    name?: string
    description?: string
    price?: number,
    category?:string
    updatedAt?: Date
}

export interface CreateProductDTO {
    name: string
    description: string
    price: number
    category: string
}