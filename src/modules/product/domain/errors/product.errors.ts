import { DomainError } from '../../../../shared/errors/index.js'

export class ProductNotFoundError extends DomainError {
  readonly code = 'PRODUCT_NOT_FOUND'
  readonly message: string

  constructor(id: string) {
    super()
    this.message = `Product with id "${id}" not found`
  }
}

export class ProductSkuAlreadyExistsError extends DomainError {
  readonly code = 'PRODUCT_SKU_CONFLICT'
  readonly message: string

  constructor(sku: string) {
    super()
    this.message = `A product with SKU "${sku}" already exists`
  }
}

export class ProductInvalidMeasureUnitError extends DomainError {
  readonly code = 'PRODUCT_INVALID_MEASURE_UNIT'
  readonly message: string

  constructor(code: string) {
    super()
    this.message = `"${code}" is not a valid measure unit code`
  }
}
