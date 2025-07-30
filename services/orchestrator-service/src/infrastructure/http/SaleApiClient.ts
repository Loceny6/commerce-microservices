/* eslint-disable @typescript-eslint/no-explicit-any */
import { ISaleRepository } from "@/domain/repositories/ISaleRepository";
import { SaleDTO } from "@/interface/dtos/sale.dto";
import { logger } from "@/shared/logger";
import axios from "axios";

export class SaleApiClient implements ISaleRepository {
    constructor(private readonly baseUrl: string, private readonly headers: Record<string, string>) { }
    async createSale(data: SaleDTO) {
        try {
            await axios.post(
                `${this.baseUrl}/sales`,
                data,
                {
                    headers: this.headers,
                }
            );
            return true;
        }
        catch (error: any) {
            logger.error(`Failed to create sale: ${error.message}`);
            return false;
        }
    }
}