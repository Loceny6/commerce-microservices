
export interface CreateUserDTO {
    readonly id: number | null,
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    role: "MANAGER" | "EMPLOYEE",
    storeId: number ,
    headOfficeId: number
}