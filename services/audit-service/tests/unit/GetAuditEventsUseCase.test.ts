import { GetAuditEventsUseCase } from "@/application/usecases/GetAuditEvents";

const mockAuditRepository = {
  findByAggregateId: jest.fn(),
  findByType: jest.fn(),
  findById: jest.fn(),
  getAll: jest.fn(),
};

describe("GetAuditEventsUseCase", () => {
  let useCase: GetAuditEventsUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetAuditEventsUseCase(mockAuditRepository as any);
  });

  it("appelle findByAggregateId si aggregateId est fourni", async () => {
    mockAuditRepository.findByAggregateId.mockResolvedValueOnce(["event1"]);
    const result = await useCase.execute(10, 0, undefined, "agg-1");
    expect(mockAuditRepository.findByAggregateId).toHaveBeenCalledWith("agg-1");
    expect(result).toEqual(["event1"]);
  });

  it("appelle findByType si type est fourni", async () => {
    mockAuditRepository.findByType.mockResolvedValueOnce(["event2"]);
    const result = await useCase.execute(10, 0, undefined, undefined, "type-1");
    expect(mockAuditRepository.findByType).toHaveBeenCalledWith("type-1");
    expect(result).toEqual(["event2"]);
  });

  it("appelle findById si id est fourni", async () => {
    mockAuditRepository.findById.mockResolvedValueOnce("event3");
    const result = await useCase.execute(10, 0, 42);
    expect(mockAuditRepository.findById).toHaveBeenCalledWith(42);
    expect(result).toEqual("event3");
  });

  it("appelle getAll si aucun filtre n'est fourni", async () => {
    mockAuditRepository.getAll.mockResolvedValueOnce(["event4"]);
    const result = await useCase.execute(5, 2);
    expect(mockAuditRepository.getAll).toHaveBeenCalledWith(5, 2);
    expect(result).toEqual(["event4"]);
  });
});
