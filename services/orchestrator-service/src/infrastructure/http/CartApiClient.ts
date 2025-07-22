import { ICartRepository } from "@/domain/repositories/ICartRepository";
import { logger } from "@/shared/logger";
import axios from "axios";
export class CartApiClient implements ICartRepository {
    constructor(private readonly baseUrl: string) {
    }

    async getCartByCustomerId(customerId: number): Promise<any> {
        try {
            const response = await axios(`${this.baseUrl}/carts/${customerId}`);
            return response.data;
        }
        catch (error) {
            logger.error("Error fetching cart:", error);
            throw new Error("Failed to fetch cart");
        }
    }
}