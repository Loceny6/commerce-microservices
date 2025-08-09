import { SendNotificationUseCase } from "@/application/usecases/SendNotificationUseCase";

const mockRepo = { sendNotification: jest.fn() };

describe("SendNotificationUseCase", () => {
  let useCase: SendNotificationUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new SendNotificationUseCase(mockRepo as any);
  });

  it("envoie une notification valide via le repository", async () => {
    const notification = {
      userId: "user-1",
      eventType: "commande_confirmee",
    };
    await useCase.execute(notification as any);
    expect(mockRepo.sendNotification).toHaveBeenCalledWith(notification);
  });

  it("rejette une notification incomplète", async () => {
    const notification = { userId: "user-1" }; // eventType manquant
    await expect(useCase.execute(notification as any)).rejects.toThrow("Invalid notification data");
    expect(mockRepo.sendNotification).not.toHaveBeenCalled();
  });
});
