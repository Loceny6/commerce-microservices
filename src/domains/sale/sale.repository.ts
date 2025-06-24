import {Sale} from "@/domains/sale/sale.entity.ts";

export interface ISaleRepository {
  getSalesBetween(from: Date, to: Date): Promise<Sale[]>;
}
