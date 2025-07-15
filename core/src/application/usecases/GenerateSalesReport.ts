import {ISaleRepository} from '@/domain/repositories/ISaleRepository';
import {SaleSummary} from "@/application/dtos/sale-summary";
import {IProductRepository} from "@/domain/repositories/IProductRepository.ts";

export class GenerateSalesReport {
    constructor(private saleRepo: ISaleRepository, private productRepo: IProductRepository) {
    }

    async execute(
        startDate: Date,
        endDate: Date,
    ): Promise<SaleSummary> {
        const sales = await this.saleRepo.getSalesBetween(startDate, endDate);
        console.log(sales[0].items);
        let totalRevenue = 0;
        const totalSales = sales.length;
        const productStats: Record<number, {
            name: string;
            quantity: number;
            category: string;
            revenue: number;
        }> = {};

        for (const sale of sales) {
            for (const item of sale.items) {
                const revenue = item.unitPrice*item.quantity;
                totalRevenue += revenue
                const product = await this.productRepo.getProductById(item.productId);
                if (!productStats[item.productId]) {
                    productStats[item.productId] = {
                        name: product.name,
                        category: product.category,
                        quantity: 0,
                        revenue: 0,
                    };
                }
                productStats[item.productId].quantity += item.quantity;
                productStats[item.productId].revenue += parseFloat(revenue.toFixed(2));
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
}

