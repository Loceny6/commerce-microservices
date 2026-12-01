import { CreateOrderUserCase } from "@/application/commands/CreateOrderUseCase";

const mockCartRepository = { getCartByCustomerId: jest.fn(), clearCart: jest.fn() };
const mockOrderRepository = {
    saveOrderReadModel: jest.fn(),
    getOrderById: jest.fn(),
    getOrdersByCustomerId: jest.fn(),
    getAllOrders: jest.fn(),
    updateOrder: jest.fn(),
};
const mockOrderPubSub = { registerListeners: jest.fn(), publishOrderCreated: jest.fn() };

describe("CreateOrderUserCase", () => {
    let useCase: CreateOrderUserCase;

    beforeEach(() => {
        jest.clearAllMocks();
        useCase = new CreateOrderUserCase(
            mockCartRepository,
            mockOrderRepository,
            mockOrderPubSub
        );
    });

    it("publie un événement COMMANDE_CREE si le panier est valide", async () => {
        mockCartRepository.getCartByCustomerId.mockResolvedValueOnce({
            items: [
                { productId: 1, quantity: 2, unitPrice: 10 },
                { productId: 2, quantity: 1, unitPrice: 20 },
            ],
        });

        await useCase.execute(123);

        expect(mockCartRepository.getCartByCustomerId).toHaveBeenCalledWith(123);
        expect(mockOrderPubSub.publishOrderCreated).toHaveBeenCalledWith(
            expect.objectContaining({
                aggregateId: expect.stringContaining("CMD-"),
                type: expect.any(String),
                payload: expect.objectContaining({
                    userId: 123,
                    items: expect.any(Array),
                    payment: expect.objectContaining({ amount: 40 }),
                }),
            })
        );
    });

    it("rejette si le panier est vide", async () => {
        mockCartRepository.getCartByCustomerId.mockResolvedValueOnce({ items: [] });
        await expect(useCase.execute(123)).rejects.toThrow("Cart is empty or does not exist");
        expect(mockOrderPubSub.publishOrderCreated).not.toHaveBeenCalled();
    });

    it("rejette si le panier n'existe pas", async () => {
        mockCartRepository.getCartByCustomerId.mockResolvedValueOnce(undefined);
        await expect(useCase.execute(123)).rejects.toThrow("Cart is empty or does not exist");
        expect(mockOrderPubSub.publishOrderCreated).not.toHaveBeenCalled();
    });
});
