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
            return response.data.data;
        }
        catch (error:any) {
            logger.error(`Error fetching cart ${error.message}`);
            throw new Error("Failed to fetch cart");
        }
    }
}