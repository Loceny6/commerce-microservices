import { ISaleRepository } from "@/domain/repositories/ISaleRepository";
import { SaleDTO } from "@/interface/dtos/sale.dto";
import axios from "axios";

export class SaleApiClient implements ISaleRepository {
    constructor(private readonly baseUrl: string, private readonly headers: Record<string, string>) { }
    async createSale(data: SaleDTO): Promise<SaleDTO> {
        try {
            const sale = await axios.post<SaleDTO>(
                `${this.baseUrl}/sales`,
                data,
                {
                    headers: this.headers,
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