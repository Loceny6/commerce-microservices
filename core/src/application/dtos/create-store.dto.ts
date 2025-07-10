export interface CreateStoreDTO {
    name: string,
    adresse: string,
    type: "REGULAR" | "LOGISTICS",
    headOfficeId: number
}