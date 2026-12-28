const MINUTE = 60_000;

export class Budget {
  private left: number;
  private countedAt = Date.now();
  private closedUntil = 0;

  constructor(private perMinute = Infinity) {
    this.left = perMinute;
  }

  waitFor(tokens: number): number {
    this.refill();
    const missing = Math.max(0, tokens - this.left);
    const refillTime = (missing / this.perMinute) * MINUTE;
    return Math.max(refillTime, this.closedFor);
  }

  get closedFor(): number {
    return Math.max(0, this.closedUntil - Date.now());
  }

  take(tokens: number) {
    this.refill();
    this.left = Math.min(this.perMinute, this.left - tokens);
  }

  close(time: number) {
    this.closedUntil = Date.now() + time;
  }

  private refill() {
    const now = Date.now();
    const added = ((now - this.countedAt) / MINUTE) * this.perMinute;
    this.countedAt = now;
    if (added > 0) this.left = Math.min(this.perMinute, this.left + added);
  }
}
