export class Store {
    constructor(
        public readonly id: number | null,
        public name: string,
        public adresse: string,
        public type: 'REGULAR' | 'LOGISTICS',
        public readonly headOfficeId: number
    ) {}
}