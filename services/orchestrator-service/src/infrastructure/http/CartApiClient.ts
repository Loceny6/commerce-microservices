/* eslint-disable @typescript-eslint/no-explicit-any */

import { ICartRepository } from "@/domain/repositories/ICartRepository";
import { logger } from "@/shared/logger";
import axios from "axios";
export class CartApiClient implements ICartRepository {
    constructor(private readonly baseUrl: string, private readonly headers: Record<string, string>) {
    }

    async getCartByCustomerId(customerId: number): Promise<any> {
        try {
            const response = await axios.get(`${this.baseUrl}/cart/customer/${customerId}/items`, { headers: this.headers });
            logger.info(`Cart fetched for customer ${customerId}`, { data: response.data });
            return response.data.data;
        }
        catch (error: any) {
            throw new Error(`Failed to fetch cart for customer ${customerId}: ${error.message}`);
        }
    }

    async clearCart(customerId: number): Promise<boolean> {
        try {
            await axios.delete(`${this.baseUrl}/cart/customer/${customerId}/clear`, { headers: this.headers });
            return true;
        } catch (error: any) {
            logger.error(`Failed to clear cart for customer ${customerId}: ${error.message}`);
            return false;
        }
    }
}