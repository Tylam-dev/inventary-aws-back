import { Inject, Injectable } from '@nestjs/common'
import { DomainError } from '../../../../shared/errors/index.js'
import { Result } from '../../../../shared/result/index.js'
import { Product } from '../../domain/entities/product.entity.js'
import { PRODUCT_REPOSITORY, ProductRepository } from '../../domain/repositories/product.repository.js'

@Injectable()
export class FindProductByIdUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly repo: ProductRepository,
  ) {}

  async execute(id: string): Promise<Result<Product, DomainError>> {
    return this.repo.findById(id)
  }
}
