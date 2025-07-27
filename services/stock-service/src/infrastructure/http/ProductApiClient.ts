/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import { IProductRepository } from "@/domain/repositories/IProductRepository.ts";

const KONG_API_KEY = process.env.KONG_API_KEY
const PRODUCT_SERVICE_TOKEN = process.env.PRODUCT_SERVICE_TOKEN
export class ProductApiClient implements IProductRepository {
    constructor(private readonly baseUrl: string = process.env.BASE_URL!) { }

    async exists(productId: number): Promise<boolean> {
        try {
            console.log("📦 URL appelée pour vérification produit:", `${this.baseUrl}/products/${productId}`);

            await axios.get(`${this.baseUrl}/products/${productId}`, {
                headers: {
                    Authorization: `Bearer ${PRODUCT_SERVICE_TOKEN}`,
                    apikey: KONG_API_KEY
                }
            });
            return true;
        } catch (err: any) {
            console.log('Erreur produit', err.message)
            if (err.response?.status === 404) return false;
            throw err;
        }
    }
}