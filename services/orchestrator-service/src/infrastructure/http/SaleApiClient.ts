import { ISaleRepository } from "@/domain/repositories/ISaleRepository";
import { SaleDTO } from "@/interface/dtos/sale.dto";
import axios from "axios";

export class SaleApiClient implements ISaleRepository {
    constructor(private readonly baseUrl: string) { }
    async createSale(data: SaleDTO): Promise<SaleDTO> {
        try {
            const sale = await axios.post<SaleDTO>(
                `${this.baseUrl}/sales`,
                data,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        apikey: `${process.env.KONG_API_KEY}`,
                        Authorization: `Bearer ${process.env.SALE_SERVICE_TOKEN}`,
                    },
                }
            );
            return sale.data;
        }
        catch (error: any) {
            console.error('Error creating sale:', error);
            throw new Error(`Failed to create sale: ${error.message}`);
        }
    }
}