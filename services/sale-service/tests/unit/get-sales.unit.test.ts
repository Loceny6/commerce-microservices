import {MockProductRepository as repoStub, fakeTotal, fakeSale} from "../__mocks__/sale-repository.mock";
import {GetSales} from "@/application/usecases/get-sales.ts";
describe('Get products', () => {
    it('should return sales and totalItems', async () => {
        const uc = new GetSales(repoStub)
        const result = await uc.execute(0, 10)
        expect(repoStub.getMany).toHaveBeenCalledWith(0, 10)
        expect(result).toEqual({ sales: [fakeSale], totalItems: fakeTotal })
    })
})
