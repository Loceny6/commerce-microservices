export class Store {
  constructor(
    public readonly id: number | null,
    public readonly headOfficeId: number | null,
    public name: string,
    public adresse: string,
    public type: string
  ) {}

  static create({headOfficeId, name, adresse, type }: {headOfficeId:number, name: string; adresse: string; type: string }): Store {
    return new Store(null,headOfficeId,  name, adresse, type)
  }

  update(data: Partial<Omit<Store, 'id' | 'update'>>): void {
    if (data.name !== undefined) this.name = data.name
    if (data.adresse !== undefined) this.adresse = data.adresse
    if (data.type !== undefined) this.type = data.type
  }

}
export interface StorePerformance {
  storeId: number,
  storeName:string,
  totalSales:number,
  totalRevenue:number,
  totalStock:number,
}
