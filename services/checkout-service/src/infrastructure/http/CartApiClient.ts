import axios from 'axios';
import {ICartRepository} from '@/domain/repositories/ICartRepository.ts';
import {SaleItem} from '@/domain/entities/SaleItem.ts';
import dotenv from "dotenv";

dotenv.config();
const KONG_API_KEY = process.env.KONG_API_KEY!
export class CartApiClient implements ICartRepository {

    constructor(private baseUrl: string = process.env.BASE_URL!) {
    }
    async getItems(customerId: number): Promise<SaleItem[]> {

        try {
            const res = await axios.get(
                `${this.baseUrl}/api/v1/cart/customer/${customerId}/items`,
                {
                    headers: {
                        "apikey": `${KONG_API_KEY}`
                    }
                }
            );
            return res.data.data.items.map((i: any) =>
                new SaleItem(i.productId, i.quantity, i.unitPrice)
            );
        } catch (error) {
            console.error(`Erreur lors de la récupération du panier pour le client ${customerId}:`, error);
            throw new Error(`Impossible de récupérer les items du panier`);
        }
    }
    async clearCart(customerId: number): Promise<void> {
        try {
            await axios.delete(
                `${this.baseUrl}/api/v1/cart/customer/${customerId}/clear`,
                {
                    headers: {
                        apikey: `${KONG_API_KEY}`
                    }
                }
            );
        } catch (error) {
            console.error(`Erreur lors du vidage du panier du client ${customerId}:`, error);
            throw new Error('Impossible de vider le panier');
        }
    }

}
