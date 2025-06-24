// domains/sale/sale.entity.ts

export interface Product {
    id: number;
    name: string;
    price: number;
}

export interface SaleItem {
    id: number;
    productId: number;
    quantity: number;
    price: number;
    product: Product;
}

export interface Sale {
    id: number;
    date: Date;
    storeId: number;
    total: number;
    items: SaleItem[];
}
