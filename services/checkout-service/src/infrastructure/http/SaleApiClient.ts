import axios from 'axios';
import {ISaleRepository} from '@/domain/repositories/ISaleRepository.ts';
import {Sale} from '@/domain/entities/Sale.ts';
import {CreateSaleDTO} from "@/application/dtos/create-sale-dto.ts";
import dotenv from "dotenv";

dotenv.config();
const KONG_API_KEY = process.env.KONG_API_KEY!

export class SaleApiClient implements ISaleRepository {
    constructor(private readonly baseUrl: string = process.env.BASE_URL!) {
    }
    async createSale(data: CreateSaleDTO): Promise<Sale> {
        try {
            const res = await axios.post(
                `${this.baseUrl}/api/v1/sales`,
                data,
                {
                    headers: {
                        apikey: `${KONG_API_KEY}`
                    }
                }
            );

            const sale = res.data.data;
            return new Sale(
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
