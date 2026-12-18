export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface CircuitBreakerOptions {
  name: string;
  failureThreshold: number;
  resetTimeoutMs: number;
}

export interface CircuitResult<T> {
  state: CircuitState;
  usedFallback: boolean;
  data: T;
}

export class CircuitBreaker {
  private state: CircuitState = 'CLOSED';
  private consecutiveFailures = 0;
  private openedAt = 0;

  constructor(private readonly options: CircuitBreakerOptions) {}

  getStatus() {
    this.evaluateHalfOpen();
    return {
      name: this.options.name,
      state: this.state,
      consecutiveFailures: this.consecutiveFailures,
      failureThreshold: this.options.failureThreshold,
      resetTimeoutMs: this.options.resetTimeoutMs,
    };
  }

  reset() {
    this.state = 'CLOSED';
    this.consecutiveFailures = 0;
    this.openedAt = 0;
  }

  private evaluateHalfOpen() {
    if (
      this.state === 'OPEN' &&
      Date.now() - this.openedAt >= this.options.resetTimeoutMs
    ) {
      this.state = 'HALF_OPEN';
    }
  }

  async execute<T>(action: () => Promise<T>, fallback: (reason: string) => T): Promise<CircuitResult<T>> {
    this.evaluateHalfOpen();

    if (this.state === 'OPEN') {
      return {
        state: 'OPEN',
        usedFallback: true,
        data: fallback(`Circuit '${this.options.name}' está OPEN — fail-fast ativado`),
      };
    }

    try {
      const data = await action();
      this.consecutiveFailures = 0;
      this.state = 'CLOSED';
      return {
        state: this.state,
        usedFallback: false,
        data,
      };
    } catch (error) {
      this.consecutiveFailures += 1;
      const reason = error instanceof Error ? error.message : String(error);

      if (this.state === 'HALF_OPEN' || this.consecutiveFailures >= this.options.failureThreshold) {
        this.state = 'OPEN';
        this.openedAt = Date.now();
      }

      return {
        state: this.state,
        usedFallback: true,
        data: fallback(reason),
      };
    }
  }
}
