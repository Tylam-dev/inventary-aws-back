import { Inject, Injectable } from '@nestjs/common'
import { randomUUID } from 'crypto'
import { DomainError } from '../../../../shared/errors/index.js'
import { PARAMETERS } from '../../../../shared/parameters/parameters.constants.js'
import { err, ok, Result } from '../../../../shared/result/index.js'
import { Product } from '../../domain/entities/product.entity.js'
import { ProductInvalidMeasureUnitError, ProductSkuAlreadyExistsError } from '../../domain/errors/product.errors.js'
import { PRODUCT_REPOSITORY, ProductRepository } from '../../domain/repositories/product.repository.js'
import { CreateProductDto } from '../dtos/create-product.dto.js'

const validMeasureUnitCodes = new Set<string>(
  Object.values(PARAMETERS.MEASURE_UNIT.children).map((c) => c.code),
)

@Injectable()
export class CreateProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repo: ProductRepository,
  ) {}

  async execute(dto: CreateProductDto): Promise<Result<Product, DomainError>> {
    if (!validMeasureUnitCodes.has(dto.measureUnitCode)) {
      return err(new ProductInvalidMeasureUnitError(dto.measureUnitCode))
    }

    const existing = await this.repo.findBySku(dto.sku)
    if (existing.ok) return err(new ProductSkuAlreadyExistsError(dto.sku))

    const product = Product.create({
      id: randomUUID(),
      name: dto.name,
      sku: dto.sku,
      price: dto.price,
      measureUnitCode: dto.measureUnitCode,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return this.repo.save(product)
  }
}
