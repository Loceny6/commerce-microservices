// services/product-service/src/application/usecases/list-products.ts

import { IProductRepository } from '@/domain/repositories/product.repository'
import { Product } from '@/domain/entities/product.entity'

export interface ListProductsResult {
    products: Product[]
    totalItems: number
}

export class GetProducts {
    constructor(private readonly repo: IProductRepository) {}
    /**
     * Récupère une page de produits et le nombre total de produits.
     * @param skip Nombre d’éléments à ignorer (offset)
     * @param take Nombre d’éléments à récupérer (limit)
     */
    async execute(skip: number, take: number, ): Promise<ListProductsResult> {
        const [products, totalItems] = await Promise.all([
            this.repo.getMany(skip, take),
            this.repo.countAll(),
        ])

        return { products, totalItems }
    }
}
