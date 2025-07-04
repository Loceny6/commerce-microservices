interface IStoreRepository {
    exists(storeId: number): Promise<boolean>
}