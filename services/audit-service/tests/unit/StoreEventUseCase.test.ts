import { StoreEventUseCase } from "@/application/usecases/StoreEventUseCase";

const mockRepo = { save: jest.fn() };

describe("StoreEventUseCase", () => {
    let useCase: StoreEventUseCase;

    beforeEach(() => {
        jest.clearAllMocks();
        useCase = new StoreEventUseCase(mockRepo as any);
    });

    it("sauvegarde un événement valide", async () => {
        const event = {
            aggregateId: "agg-1",
            type: "commande_cree",
            sujet: "commande",
            success: true,
            service: "order-service",
            timestamp: new Date().toISOString(),
        };
        mockRepo.save.mockResolvedValueOnce(event);

        const result = await useCase.execute(event as any);

        expect(mockRepo.save).toHaveBeenCalledWith(event);
        expect(result).toBe(event);
    });

    it("rejette un événement incomplet", async () => {
        const event = {
            aggregateId: "agg-1",
            // type manquant
            sujet: "commande",
            success: true,
            service: "order-service",
            timestamp: new Date().toISOString(),
        };
        await expect(useCase.execute(event as any)).rejects.toThrow("Invalid audit event data");
        expect(mockRepo.save).not.toHaveBeenCalled();
    });
});
