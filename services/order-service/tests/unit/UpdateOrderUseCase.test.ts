import { UpdateOrderUseCase } from "@/application/commands/UpdateOrderUseCase";

const mockRepo = {
    saveOrderReadModel: jest.fn(),
    getOrderById: jest.fn(),
    getOrdersByCustomerId: jest.fn(),
    getAllOrders: jest.fn(),
    updateOrder: jest.fn(),
};

describe("UpdateOrderUseCase", () => {
    let useCase: UpdateOrderUseCase;

    beforeEach(() => {
        jest.clearAllMocks();
        useCase = new UpdateOrderUseCase(mockRepo);
    });

    it("met à jour une commande avec des données valides", async () => {
        const orderId = "order-1";
        const orderData = { status: "CONFIRMED" };
        const updatedOrder = { id: orderId, ...orderData };
        mockRepo.updateOrder.mockResolvedValueOnce(updatedOrder);

        const result = await useCase.execute(orderId, orderData);
        expect(mockRepo.updateOrder).toHaveBeenCalledWith(orderId, orderData);
        expect(result).toBe(updatedOrder);
    });

    it("rejette si l'orderId est manquant", async () => {
        await expect(useCase.execute("", { status: "CONFIRMED" })).rejects.toThrow("Order ID is required");
        expect(mockRepo.updateOrder).not.toHaveBeenCalled();
    });

    it("rejette si orderData est vide", async () => {
        await expect(useCase.execute("order-1", {})).rejects.toThrow("Order data is required for update");
        expect(mockRepo.updateOrder).not.toHaveBeenCalled();
    });
});
