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
}