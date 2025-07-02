import axios from 'axios';
import { ICartRepository } from '@/domain/repositories/ICartRepository.ts';
import { SaleItem } from '@/domain/entities/SaleItem.ts';
import dotenv from "dotenv";
dotenv.config();
export class CartApiClient implements ICartRepository {
    constructor(private baseUrl: string = process.env.CART_SERVICE_URL!) {}
    async getItems(customerId: number): Promise<SaleItem[]> {
        const res = await axios.get(`${this.baseUrl}/api/v1/cart/${customerId}/items`);
        return res.data.data.items.map((i: any) =>
            new SaleItem(i.productId, i.quantity, i.unitPrice)
        );
    }

    async clearCart(customerId: number): Promise<void> {
        await axios.delete(`${this.baseUrl}/api/v1/cart/${customerId}`);
    }
}
