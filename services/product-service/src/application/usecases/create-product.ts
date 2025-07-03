import {CreateProductDTO} from "@/application/dtos/product.dtos";
import {IProductRepository} from "@/domain/repositories/product.repository";
import {Product} from "@/domain/entities/product.entity";

export class CreateProduct {
    constructor(private readonly repo: IProductRepository) {}
    /**
     * Crée un nouveau produit et le renvoie.
     */
    async execute(data: CreateProductDTO): Promise<Product> {
        return this.repo.save(data)
    }
}