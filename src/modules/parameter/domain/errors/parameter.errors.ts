import { DomainError } from '../../../../shared/errors/index.js'

export class ParameterNotFoundError extends DomainError {
  readonly code = 'PARAMETER_NOT_FOUND'
  readonly message: string

  constructor(identifier: string) {
    super()
    this.message = `Parameter "${identifier}" not found`
  }
}
