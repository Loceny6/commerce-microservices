import { IStockRepository } from "@/domain/repositories/IStockRepository";
import axios from "axios";

export class StockApiClient implements IStockRepository {
    constructor(private readonly baseUrl: string, private readonly headers: Record<string, string>) { }

    async reserve(storeId: number, items: { productId: number; quantity: number }[]): Promise<boolean> {
        const promises = items.map(item =>
            axios.put(`${this.baseUrl}/stocks/stores/${storeId}/products/${item.productId}/reserve`,
                { quantity: item.quantity },
                {
                    headers: this.headers
                }
            )
        );
        const results = await Promise.allSettled(promises);
        return results.every(result => result.status === 'fulfilled');
    }

    async release(storeId: number, items: { productId: number; quantity: number }[]): Promise<boolean> {
        const promises = items.map(item =>
            axios.put(`${this.baseUrl}/stocks/stores/${storeId}/products/${item.productId}/release`,
                { quantity: item.quantity },

                {
                    headers: this.headers,
                }
            )
        );
        const results = await Promise.allSettled(promises);
        return results.every(result => result.status === 'fulfilled');
    }

}