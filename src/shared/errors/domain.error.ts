export abstract class DomainError {
  abstract readonly code: string
  abstract readonly message: string
}

export class NotFoundError extends DomainError {
  readonly code = 'NOT_FOUND'
  constructor(readonly message: string) {
    super()
  }
}

export class ConflictError extends DomainError {
  readonly code = 'CONFLICT'
  constructor(readonly message: string) {
    super()
  }
}

export class ValidationError extends DomainError {
  readonly code = 'VALIDATION_ERROR'
  constructor(readonly message: string) {
    super()
  }
}

export class UnauthorizedError extends DomainError {
  readonly code = 'UNAUTHORIZED'
  constructor(readonly message: string) {
    super()
  }
}

export class PersistenceError extends DomainError {
  readonly code = 'PERSISTENCE_ERROR'
  constructor(readonly message: string) {
    super()
  }
}
