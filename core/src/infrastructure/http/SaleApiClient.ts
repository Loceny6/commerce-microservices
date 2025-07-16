/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';
import {ISaleRepository} from '@/domain/repositories/ISaleRepository.ts';
import {Sale} from '@/domain/entities/Sale';
import {CreateSaleDTO} from "@/application/dtos/create-sale-dto.ts";
import dotenv from "dotenv";

dotenv.config();

const KONG_API_KEY = process.env.KONG_API_KEY!
const BASE_URL = process.env.BASE_URL!
const SALE_API_TOKEN = process.env.SALE_API_TOKEN!

export class SaleApiClient implements ISaleRepository {
    constructor() {
    }

    async createSale(data: CreateSaleDTO): Promise<Sale> {
        try {
            const res = await axios.post(
                `${BASE_URL}/sales`,
                data,
                {
                    headers: {
                        apikey: `${KONG_API_KEY}`,
                        Authorization: `Bearer ${SALE_API_TOKEN}`,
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
        } catch (error:any) {
            throw new Error(`Échec de la création de la vente ${error}`);
        }
    }
    async getSalesBetween(startDate: Date, endDate: Date) {
        try {
            const res = await axios.get(`${BASE_URL}/sales?start=${startDate}&end=${endDate}`, {
                headers: {
                    "apikey": `${KONG_API_KEY}`,
                    Authorization: `Bearer ${SALE_API_TOKEN}`,
                },
            });
            return res.data.data
        } catch (error) {
            throw new Error(`Échec de la récupération des ventes ${error}`);
        }
    }

}
