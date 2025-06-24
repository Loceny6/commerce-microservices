import {CreateProductInput, UpdateProductInput} from "@/application/product/dtos/product-input.ts";

export class Product {
  constructor(
    public id: number | null,
    public name: string,
    public description: string | null,
    public category: string | null,
    public price: number,
    public createdAt?: Date,
    public updatedAt?: Date
  ) {}

  static create(
   data:CreateProductInput): Product {
    return new Product(
      null,
      data.name,
      data.description ?? null,
      data.category ?? null,
      data.price,
      new Date(),
      new Date()
    )
  }

   update(data: UpdateProductInput): void {
    if (data.name !== undefined) this.name = data.name
    if (data.description !== undefined) this.description = data.description
    if (data.category !== undefined) this.category = data.category
    if (data.price !== undefined) this.price = data.price
    if (data.updatedAt !== undefined) this.updatedAt = data.updatedAt
  }

}
