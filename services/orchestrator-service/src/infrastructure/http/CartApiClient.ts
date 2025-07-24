/* eslint-disable @typescript-eslint/no-explicit-any */

import { ICartRepository } from "@/domain/repositories/ICartRepository";
import axios from "axios";
export class CartApiClient implements ICartRepository {
    constructor(private readonly baseUrl: string, private readonly headers: Record<string, string>) {
    }
    async clearCart(customerId: number): Promise<void> {
        try {
            await axios.delete(`${this.baseUrl}/cart/customer/${customerId}/clear`, { headers: this.headers });
        } catch (error: any) {
            throw new Error(`Failed to clear cart: ${error.message}`);
        }
    }

    async getCartByCustomerId(customerId: number): Promise<any> {
        try {
            const response = await axios.get(`${this.baseUrl}/cart/customer/${customerId}/items`, { headers: this.headers });
            return response.data.data;
        }
        catch (error: any) {
            throw new Error(`Failed to fetch cart for customer ${customerId}: ${error.message}`);
        }
    }
}