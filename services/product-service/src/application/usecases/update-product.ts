import {IProductRepository} from "@/domain/repositories/product.repository.ts";
import {UpdateProductDTO} from "@/application/dtos/product.dtos.ts";
import {Product} from "@/domain/entities/product.entity.ts";

export class UpdateProduct {
    constructor(private readonly repo: IProductRepository) {
    }
    /**
     * Mets à jour un produit existant et renvoie la version modifiée.
     * Lève une erreur si le produit n'existe pas.
     */
    async execute(id: number, data: UpdateProductDTO): Promise<Product> {
        return this.repo.update(id, data)
    }

}