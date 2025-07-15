import {GetProductDTO} from "@/application/dtos/get-product.dto.ts";

export interface IProductRepository {
    getProductById(productId: number): Promise<GetProductDTO>;
}