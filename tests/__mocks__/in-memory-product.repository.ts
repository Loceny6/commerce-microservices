import { Product } from '@/domains/product/product.entity'
import { IProductRepository } from '@/domains/product/product.repository'
import {UpdateProductInput} from "@/application/product/dtos/product-input.ts";

export class InMemoryProductRepository implements IProductRepository {
    public products: Product[] = []

    async findById(id: number) {
        return this.products.find(p => p.id === id) ?? null
    }

    async update(data: UpdateProductInput):Promise<Product> {
        const product = this.products.find(p => p.id === data.productId)
        if (!product) throw new Error('Produit non trouvé')

        if (data.name !== undefined) product.name = data.name
        if (data.description !== undefined) product.description = data.description
        if (data.price !== undefined) product.price = data.price
        if (data.category !== undefined) product.category = data.category

        return product
    }

    async save(product: Product) {
        product.id = this.products.length + 1
        this.products.push(product)
        return product
    }

    async delete(id: number) {
        this.products = this.products.filter(p => p.id !== id)
    }

    async findAll() {
        return this.products
    }
}
