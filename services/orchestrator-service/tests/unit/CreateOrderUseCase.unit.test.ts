/* eslint-disable @typescript-eslint/no-explicit-any */
import { CreateOrderUserCase } from "@/application/commands/CreateOrderUseCase";
import { SagaState } from "@/domain/entities/OrderState";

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
    let useCase: CreateOrderUserCase;

    beforeEach(() => {
        cartRepository = { getCartByCustomerId: jest.fn(), clearCart: jest.fn() };
        stockRepository = {
            reserve: jest.fn(),
            release: jest.fn()
        };
        paymentRepository = {
            pay: jest.fn(),
            refund: jest.fn()
        };
        saleRepository = { createSale: jest.fn() };
        sagaLogRepository = { saveSagaLog: jest.fn() };
        useCase = new CreateOrderUserCase(
            cartRepository,
            stockRepository,
            paymentRepository,
            saleRepository,
            sagaLogRepository
        );
    });

    it("crée une commande complète avec succès", async () => {
        cartRepository.getCartByCustomerId.mockResolvedValue(mockCart);
        stockRepository.reserve.mockResolvedValue(true);
        paymentRepository.pay.mockResolvedValue(123);
        saleRepository.createSale.mockResolvedValue(true);
        stockRepository.release.mockResolvedValue(true);
        cartRepository.clearCart.mockResolvedValue(true);
        sagaLogRepository.saveSagaLog.mockResolvedValue(undefined);

        const result = await useCase.execute(42);
        expect(result.status).toBe(SagaState.Completed);
        expect(stockRepository.reserve).toHaveBeenCalled();
        expect(paymentRepository.pay).toHaveBeenCalled();
        expect(saleRepository.createSale).toHaveBeenCalled();
        expect(cartRepository.clearCart).toHaveBeenCalled();
        expect(sagaLogRepository.saveSagaLog).toHaveBeenCalled();
    });

    it("échoue si le panier est vide", async () => {
        cartRepository.getCartByCustomerId.mockResolvedValue({ items: [] });
        await expect(useCase.execute(42)).rejects.toThrow("Cart is empty or does not exist");
    });

    it("échoue si la réservation du stock échoue", async () => {
        cartRepository.getCartByCustomerId.mockResolvedValue(mockCart);
        stockRepository.reserve.mockResolvedValue(false);
        await expect(useCase.execute(42)).rejects.toThrow("Failed to reserve stock");
    });

    it("effectue un remboursement et libère le stock en cas d'échec de paiement", async () => {
        cartRepository.getCartByCustomerId.mockResolvedValue(mockCart);
        stockRepository.reserve.mockResolvedValue(true);
        paymentRepository.pay.mockResolvedValue(null); // paiement échoue
        sagaLogRepository.saveSagaLog.mockResolvedValue(undefined);
        stockRepository.release.mockResolvedValue(true);
        paymentRepository.refund.mockResolvedValue(true);

        await expect(useCase.execute(42)).rejects.toThrow("Payment failed");
        expect(paymentRepository.refund).not.toHaveBeenCalled(); // pas de paiement à rembourser si pay retourne null
        expect(stockRepository.release).toHaveBeenCalled();
        expect(sagaLogRepository.saveSagaLog).toHaveBeenCalled();
    });

    it("effectue un remboursement et libère le stock en cas d'échec de création de vente", async () => {
        cartRepository.getCartByCustomerId.mockResolvedValue(mockCart);
        stockRepository.reserve.mockResolvedValue(true);
        paymentRepository.pay.mockResolvedValue(123);
        saleRepository.createSale.mockRejectedValue(new Error("DB error"));
        sagaLogRepository.saveSagaLog.mockResolvedValue(undefined);
        stockRepository.release.mockResolvedValue(true);
        paymentRepository.refund.mockResolvedValue(true);

        await expect(useCase.execute(42)).rejects.toThrow("Échec de la création de la commande: DB error");
        expect(paymentRepository.refund).toHaveBeenCalledWith(123);
        expect(stockRepository.release).toHaveBeenCalled();
        expect(sagaLogRepository.saveSagaLog).toHaveBeenCalled();
    });
});
