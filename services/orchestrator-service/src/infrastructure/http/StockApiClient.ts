import { IStockRepository } from "@/domain/repositories/IStockRepository";
import axios from "axios";

export class StockApiClient implements IStockRepository {
    constructor(private readonly baseUrl: string, private readonly headers: Record<string, string>) { }
    async checkStockAvailability(storeId: number, productId: number, quantity: number): Promise<boolean> {
        try {
            const res = await axios.get(
                `${this.baseUrl}/stocks/stores/${storeId}/products/${productId}/stock`,
                {
                    headers: this.headers
                }
            );
            return res.data.data.quantity >= quantity;
        } catch (error) {
            throw new Error(`Impossible de récupérer la quantité disponible pour produit ${productId} dans le magasin ${storeId} ${error}`);
        }
    }

    async reserve(storeId: number, items: { productId: number; quantity: number }[]): Promise<void> {
        const promises = items.map(item =>
            axios.put(`${this.baseUrl}/stocks/stores/${storeId}/products/${item.productId}/reserve`,
                { quantity: item.quantity },
                {
                    headers: this.headers
                }
            )
        );
        try {
            await Promise.allSettled(promises);
        } catch (error) {
            throw new Error(`Failed to reserve stock: ${error}`);
        }
    }

    async release(storeId: number, items: { productId: number; quantity: number }[]): Promise<void> {
        const promises = items.map(item =>
            axios.put(`${this.baseUrl}/stocks/stores/${storeId}/products/${item.productId}/release`,
                { quantity: item.quantity },

                {
                    headers: this.headers,
                }
            )
        );
        try {
            await Promise.allSettled(promises);
        } catch (error) {
            throw new Error(`Failed to release stock: ${error}`);
        }
    }
}