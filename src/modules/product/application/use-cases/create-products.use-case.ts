import { Inject, Injectable } from '@nestjs/common'
import { randomUUID } from 'crypto'
import { DomainError } from '../../../../shared/errors/index.js'
import { PARAMETERS } from '../../../../shared/parameters/parameters.constants.js'
import { err, Result } from '../../../../shared/result/index.js'
import { Product } from '../../domain/entities/product.entity.js'
import { ProductInvalidMeasureUnitError } from '../../domain/errors/product.errors.js'
import { PRODUCT_REPOSITORY, ProductRepository } from '../../domain/repositories/product.repository.js'
import { CreateProductDto } from '../dtos/create-product.dto.js'

const validMeasureUnitCodes = new Set<string>(
  Object.values(PARAMETERS.MEASURE_UNIT.children).map((c) => c.code),
)

@Injectable()
export class CreateProductsUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repo: ProductRepository,
  ) {}

  async execute(dtos: CreateProductDto[]): Promise<Result<Product[], DomainError>> {
    for (const dto of dtos) {
      if (!validMeasureUnitCodes.has(dto.measureUnitCode)) {
        return err(new ProductInvalidMeasureUnitError(dto.measureUnitCode))
      }
    }

    const products = dtos.map((dto) =>
      Product.create({
        id: randomUUID(),
        name: dto.name,
        sku: dto.sku,
        price: dto.price,
        measureUnitCode: dto.measureUnitCode,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    )

    return this.repo.saveMany(products)
  }
}
