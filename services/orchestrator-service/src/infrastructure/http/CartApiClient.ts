import { ICartRepository } from "@/domain/repositories/ICartRepository";
import { logger } from "@/shared/logger";
import axios from "axios";
export class CartApiClient implements ICartRepository {
    constructor(private readonly baseUrl: string, private readonly headers: Record<string, string>) {
    }

    async getCartByCustomerId(customerId: number): Promise<any> {
        try {
            const response = await axios.get(`${this.baseUrl}/carts/${customerId}`, { headers: this.headers });
            return response.data;
        }
        catch (error) {
            logger.error("Error fetching cart:", error);
            throw new Error("Failed to fetch cart");
        }
    }
}