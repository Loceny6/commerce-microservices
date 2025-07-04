export class User {
    constructor(
        public readonly id: number | null,
        public firstName: string,
        public lastName: string,
        public email: string,
        public password: string,
        public role: 'MANAGER' | 'EMPLOYEE',
        public readonly storeId: number | null,
        public readonly headOfficeId: number | null
    ) {}
}