import axios from 'axios';
import {ISaleRepository} from '@/domain/repositories/ISaleRepository.ts';
import {Sale} from '@/domain/entities/Sale.ts';
import {CreateSaleDTO} from "@/application/dtos/create-sale-dto.ts";
import dotenv from "dotenv";
dotenv.config();
export class SaleApiClient implements ISaleRepository {
    constructor(private readonly baseUrl: string = process.env.SALE_SERVICE_URL!) {
    }

    async createSale(data: CreateSaleDTO): Promise<Sale> {
        const res = await axios.post(
            `${this.baseUrl}/api/v1/sales/create`,
            {
                data: data,
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
        );
        const sale = res.data.data;
        return new Sale(sale.id, sale.userId, 'customer', sale.items, sale.totalAmount, sale.createdAt);
    }
}
