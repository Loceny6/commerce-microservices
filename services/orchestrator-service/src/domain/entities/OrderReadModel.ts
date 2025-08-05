export class OrderReadModel {
    constructor(
        public id: string,
        public customerId: number,
        public status: string,
        public total: number,
        public createdAt: Date = new Date(),
        public updatedAt: Date = new Date()
    ) { }
}