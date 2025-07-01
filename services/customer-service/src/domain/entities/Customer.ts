export class Customer {
    constructor(
        public readonly id: number | null,
        public readonly email: string,
        public name: string,
        public readonly password: string,
        public readonly createdAt: Date,
        public readonly updatedAt: Date
    ) {}
}