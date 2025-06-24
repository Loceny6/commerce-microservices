// application/sale/generate-sale-report.ts

import { ISaleRepository } from '@/domains/sale/sale.repository';
import {SaleSummary} from "@/application/sale/dto/sale-summary.ts";

export async function generateSalesReport(
    startDate: Date,
    endDate: Date,
    repo: ISaleRepository
): Promise<SaleSummary> {
  const sales = await repo.getSalesBetween(startDate, endDate);

  let totalRevenue = 0;
  const totalSales = sales.length;
  const productStats: Record<number, {
    name: string;
    quantity: number;
    revenue: number;
  }> = {};

  for (const sale of sales) {
    for (const item of sale.items) {
      const revenue = item.quantity * item.product.price;
      totalRevenue += revenue;

      if (!productStats[item.productId]) {
        productStats[item.productId] = {
          name: item.product.name,
          quantity: 0,
          revenue: 0,
        };
      }

      productStats[item.productId].quantity += item.quantity;
      productStats[item.productId].revenue += revenue;
    }
  }

  const topProducts = Object.entries(productStats)
      .map(([productId, stats]) => ({
        productId: Number(productId),
        ...stats,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

  return {
    totalRevenue: parseFloat(totalRevenue.toFixed(2)),
    totalSales,
    topProducts,
  };
}
