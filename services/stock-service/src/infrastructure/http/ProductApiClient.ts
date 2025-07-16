/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import {IProductRepository} from "@/domain/repositories/IProductRepository.ts";

export class ProductApiClient implements IProductRepository{
    constructor(private readonly baseUrl: string = process.env.PRODUCT_SERVICE_URL!) {}

    async exists(productId: number): Promise<boolean> {
        try {
            await axios.get(`${this.baseUrl}/api/v1/products/${productId}`);
            return true;
        } catch (err: any) {
            if (err.response?.status === 404) return false;
            throw err;
        }
    }
}