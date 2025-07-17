/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';
import {ICartRepository} from '@/domain/repositories/ICartRepository.ts';
import dotenv from "dotenv";
import {CartDTO} from "@/application/dtos/cart.dto.ts";

dotenv.config();
const BASE_URL = process.env.BASE_URL!
const KONG_API_KEY = process.env.KONG_API_KEY!
const CART_SERVICE_API_TOKEN = process.env.CART_SERVICE_API_TOKEN!
export class CartApiClient implements ICartRepository {

    async  getCustomerCart(customerId: number): Promise<CartDTO> {
        try {
            const res = await axios.get(`${BASE_URL}/cart/customer/${customerId}/items`, {
                headers: {
                    apikey: KONG_API_KEY,
                    Authorization: CART_SERVICE_API_TOKEN,
                }
            });

            const cartData = res.data.data;

            const items = cartData.items.map((i: any) => ({
                productId: i.productId,
                quantity: i.quantity,
                unitPrice: i.unitPrice
            }));

            return {
                customerId: cartData.customerId,
                items
            };

        } catch (error) {
            console.error(`Erreur lors de la récupération du panier pour le client ${customerId}:`, error);
            throw new Error(`Impossible de récupérer les items du panier`);
        }
    }

    async clearCustomerCart(customerId: number): Promise<void> {
        try {
            await axios.delete(
                `${BASE_URL}/cart/customer/${customerId}/clear`,
                {
                    headers: {
                        apikey: KONG_API_KEY,
                        Authorization: CART_SERVICE_API_TOKEN,
                    }
                }
            );
        } catch (error) {
            console.error(`Erreur lors du vidage du panier du client ${customerId}:`, error);
            throw new Error('Impossible de vider le panier');
        }
    }

}
