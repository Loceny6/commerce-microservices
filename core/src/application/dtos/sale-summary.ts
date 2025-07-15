export interface SaleSummary {
    totalRevenue: number
    totalSales: number
    topProducts: Array<{ productId: number, name: string, quantity: number, revenue: number }>
}