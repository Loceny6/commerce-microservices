import axios from 'axios';
import {ISaleRepository} from '@/domain/repositories/ISaleRepository.ts';
import {SaleDto} from "@/application/dtos/sale-dto.ts";
import dotenv from "dotenv";

dotenv.config();
const KONG_API_KEY = process.env.KONG_API_KEY!
const BASE_URL = process.env.BASE_URL!
const SALE_SERVICE_API_TOKEN = process.env.SALE_SERVICE_API_TOKEN!
export class SaleApiClient implements ISaleRepository {
    async  createSale(data: SaleDto): Promise<SaleDto> {
        try {
            const res = await axios.post<{ data: SaleDto }>(`${BASE_URL}/sales`, data, {
                headers: {
                    apikey: `${KONG_API_KEY}`,
                    Authorization: SALE_SERVICE_API_TOKEN
                }
            });

            const sale = res.data.data;

            return {
                userId: sale.userId,
                userType: sale.userType,
                storeId: sale.storeId,
                items: sale.items.map((i) => ({
                    productId: i.productId,
                    quantity: i.quantity,
                    unitPrice: i.unitPrice
                })),
                payment: {
                    amount: sale.payment.amount,
                    method: sale.payment.method
                }
            };

        } catch (error) {
            console.error('Erreur lors de la création de la vente:', error);
            throw new Error(`Échec de la création de la vente ${error} ${JSON.stringify(data)}`);
        }
    }


}
