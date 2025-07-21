export class Payment {
  constructor(
    public readonly id: number,
    public readonly amount: number,
    public readonly method: 'CASH' | 'CARD',
    public refunded: boolean = false,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date(),
  ) {}
}