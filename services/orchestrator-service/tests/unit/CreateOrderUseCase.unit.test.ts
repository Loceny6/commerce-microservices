/* eslint-disable @typescript-eslint/no-explicit-any */
import { CreateOrderSaga } from "@/application/usecases/CreateOrderUseCase";
import { OrderState } from "@/domain/entities/OrderState";

const mockCart = {
    items: [
        { productId: 1, quantity: 2, unitPrice: 10 },
        { productId: 2, quantity: 1, unitPrice: 20 }
    ]
};

describe("CreateOrderSaga", () => {
    let cartRepository: any;
    let stockRepository: any;
    let paymentRepository: any;
    let saleRepository: any;
    let sagaLogRepository: any;
    let useCase: CreateOrderSaga;

    beforeEach(() => {
        cartRepository = { getCartByCustomerId: jest.fn(), clearCart: jest.fn() };
        stockRepository = {
            checkStockAvailability: jest.fn(),
            reserve: jest.fn(),
            release: jest.fn()
        };
        paymentRepository = {
            pay: jest.fn(),
            refund: jest.fn()
        };
        saleRepository = { createSale: jest.fn() };
        sagaLogRepository = { saveSagaLog: jest.fn() };
        useCase = new CreateOrderSaga(
            cartRepository,
            stockRepository,
            paymentRepository,
            saleRepository,
            sagaLogRepository
        );
    });

    it("crée une commande complète avec succès", async () => {
        cartRepository.getCartByCustomerId.mockResolvedValue(mockCart);
        stockRepository.checkStockAvailability.mockResolvedValue(true);
        stockRepository.reserve.mockResolvedValue(undefined);
        paymentRepository.pay.mockResolvedValue({ paymentId: 123 });
        saleRepository.createSale.mockResolvedValue(undefined);
        cartRepository.clearCart.mockResolvedValue(undefined);
        sagaLogRepository.saveSagaLog.mockResolvedValue(undefined);

        const result = await useCase.execute(42);
        expect(result.status).toBe(OrderState.Completed);
        expect(stockRepository.reserve).toHaveBeenCalled();
        expect(paymentRepository.pay).toHaveBeenCalled();
        expect(saleRepository.createSale).toHaveBeenCalled();
        expect(sagaLogRepository.saveSagaLog).toHaveBeenCalled();
    });

    it("échoue si le panier est vide", async () => {
        cartRepository.getCartByCustomerId.mockResolvedValue({ items: [] });
        await expect(useCase.execute(42)).rejects.toThrow("Cart is empty or does not exist");
    });

    it("échoue si le stock est insuffisant", async () => {
        cartRepository.getCartByCustomerId.mockResolvedValue(mockCart);
        stockRepository.checkStockAvailability.mockResolvedValueOnce(false);
        await expect(useCase.execute(42)).rejects.toThrow("Insufficient stock for product 1");
    });

    it("effectue un remboursement et libère le stock en cas d'échec du paiement", async () => {
        cartRepository.getCartByCustomerId.mockResolvedValue(mockCart);
        stockRepository.checkStockAvailability.mockResolvedValue(true);
        stockRepository.reserve.mockResolvedValue(undefined);
        paymentRepository.pay.mockResolvedValue({ paymentId: 123 });
        saleRepository.createSale.mockRejectedValue(new Error("DB error"));
        sagaLogRepository.saveSagaLog.mockResolvedValue(undefined);
        stockRepository.release.mockResolvedValue(undefined);
        paymentRepository.refund.mockResolvedValue(undefined);

        const result = await useCase.execute(42);
        expect(result.status).toBe(OrderState.Failed);
        expect(paymentRepository.refund).toHaveBeenCalledWith(123);
        expect(stockRepository.release).toHaveBeenCalled();
        expect(sagaLogRepository.saveSagaLog).toHaveBeenCalled();
    });
});
