export class CorrelationIdUtil {
  private static readonly STORAGE_KEY = 'correlation_id';

  static generate(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
  }

  static getOrCreate(): string {
    if (typeof window === 'undefined') {
      return this.generate();
    }

    let correlationId = sessionStorage.getItem(this.STORAGE_KEY);
    if (!correlationId) {
      correlationId = this.generate();
      sessionStorage.setItem(this.STORAGE_KEY, correlationId);
    }
    return correlationId;
  }

  static clear(): void {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(this.STORAGE_KEY);
    }
  }
}
