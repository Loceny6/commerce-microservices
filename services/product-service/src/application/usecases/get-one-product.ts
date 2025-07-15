import {IProductRepository} from "@/domain/repositories/product.repository.ts";
import {Product} from "@/domain/entities/product.entity.ts";
export class GetOneProduct{
    constructor(private repo:IProductRepository) {
    }
    async execute(productId:number):Promise<Product | null> {
        return this.repo.getById(productId);
    }
}