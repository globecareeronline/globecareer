// Shared job error types

export class JobBlockedError extends Error {
  code = 'BLOCKED';

  constructor(message: string) {
    super(message);
    this.name = 'JobBlockedError';
  }
}

export function isJobBlockedError(error: unknown): error is JobBlockedError {
  return !!error && typeof error === 'object' && (error as any).code === 'BLOCKED';
}
