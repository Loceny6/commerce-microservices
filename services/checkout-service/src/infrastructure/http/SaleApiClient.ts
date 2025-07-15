import axios from 'axios';
import {ISaleRepository} from '@/domain/repositories/ISaleRepository.ts';
import {Cart} from '@/domain/entities/Cart.ts';
import {CreateSaleDTO} from "@/application/dtos/create-sale-dto.ts";
import dotenv from "dotenv";

dotenv.config();
const KONG_API_KEY = process.env.KONG_API_KEY!
const BASE_URL = process.env.BASE_URL!
const SALE_SERVICE_API_TOKEN = process.env.SALE_SERVICE_API_TOKEN!
export class SaleApiClient implements ISaleRepository {
    async createSale(data: CreateSaleDTO): Promise<Cart> {
        try {
            const res = await axios.post(
                `${BASE_URL}/sales`,
                data,
                {
                    headers: {
                        apikey: `${KONG_API_KEY}`,
                        Authorization: SALE_SERVICE_API_TOKEN
                    }
                }
            );

            const sale = res.data.data;
            return new Cart(
                sale.id,
                sale.userId,
                'customer',
                sale.items,
                sale.totalAmount,
                sale.createdAt
            );
        } catch (error) {
            console.error('Erreur lors de la création de la vente:', error);
            throw new Error(`Échec de la création de la vente ${error} ${JSON.stringify(data)}`);
        }
    }

}
