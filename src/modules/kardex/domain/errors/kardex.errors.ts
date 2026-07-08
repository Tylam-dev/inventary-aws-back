import { DomainError } from '../../../../shared/errors/index.js'

export class KardexProductNotFoundError extends DomainError {
  readonly code = 'KARDEX_PRODUCT_NOT_FOUND'
  readonly message: string

  constructor(sku: string) {
    super()
    this.message = `Product with SKU "${sku}" not found`
  }
}

export class KardexWarehouseNotFoundError extends DomainError {
  readonly code = 'KARDEX_WAREHOUSE_NOT_FOUND'
  readonly message: string

  constructor(id: string) {
    super()
    this.message = `Warehouse with id "${id}" not found`
  }
}

export class KardexInvalidMovementTypeError extends DomainError {
  readonly code = 'KARDEX_INVALID_MOVEMENT_TYPE'
  readonly message: string

  constructor(code: string) {
    super()
    this.message = `"${code}" is not a valid kardex movement type`
  }
}

export class KardexInvalidWarehouseFieldsError extends DomainError {
  readonly code = 'KARDEX_INVALID_WAREHOUSE_FIELDS'
  readonly message: string

  constructor(message: string) {
    super()
    this.message = message
  }
}

export class KardexMissingUnitCostError extends DomainError {
  readonly code = 'KARDEX_MISSING_UNIT_COST'
  readonly message = 'unitCost is required for a PURCHASE movement'
}
