import {CreateProductDTO} from "@/application/dtos/product.dtos.ts";
import {IProductRepository} from "@/domain/repositories/product.repository.ts";
import {Product} from "@/domain/entities/product.entity.ts";

export class CreateProduct {
    constructor(private readonly repo: IProductRepository) {}
    /**
     * Crée un nouveau produit et le renvoie.
     */
    async execute(data: CreateProductDTO): Promise<Product> {
        return this.repo.save(data)
    }
}