import { DomainError } from '../../../../shared/errors/index.js'

export class WarehouseNotFoundError extends DomainError {
  readonly code = 'WAREHOUSE_NOT_FOUND'
  readonly message: string

  constructor(id: string) {
    super()
    this.message = `Warehouse with id "${id}" not found`
  }
}

export class WarehouseNameAlreadyExistsError extends DomainError {
  readonly code = 'WAREHOUSE_NAME_CONFLICT'
  readonly message: string

  constructor(name: string) {
    super()
    this.message = `A warehouse named "${name}" already exists`
  }
}
