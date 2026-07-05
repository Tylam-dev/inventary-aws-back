import { DomainError } from '../../../../shared/errors/index.js'
import { Result } from '../../../../shared/result/index.js'
import { Product } from '../entities/product.entity.js'

export abstract class ProductRepository {
  abstract findById(id: string): Promise<Result<Product, DomainError>>
  abstract findBySku(sku: string): Promise<Result<Product, DomainError>>
  abstract findAll(): Promise<Result<Product[], DomainError>>
  abstract save(product: Product): Promise<Result<Product, DomainError>>
  abstract saveMany(products: Product[]): Promise<Result<Product[], DomainError>>
  abstract delete(id: string): Promise<Result<void, DomainError>>
}

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY')
