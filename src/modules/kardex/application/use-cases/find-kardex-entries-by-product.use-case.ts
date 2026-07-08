import { Inject, Injectable } from '@nestjs/common'
import { DomainError } from '../../../../shared/errors/index.js'
import { err, Result } from '../../../../shared/result/index.js'
import { PRODUCT_REPOSITORY, ProductRepository } from '../../../product/domain/repositories/product.repository.js'
import { KardexEntry } from '../../domain/entities/kardex-entry.entity.js'
import { KardexProductNotFoundError } from '../../domain/errors/kardex.errors.js'
import { KARDEX_REPOSITORY, KardexRepository } from '../../domain/repositories/kardex.repository.js'

@Injectable()
export class FindKardexEntriesByProductUseCase {
  constructor(
    @Inject(KARDEX_REPOSITORY) private readonly repo: KardexRepository,
    @Inject(PRODUCT_REPOSITORY) private readonly productRepo: ProductRepository,
  ) {}

  async execute(productSku: string): Promise<Result<KardexEntry[], DomainError>> {
    const product = await this.productRepo.findBySku(productSku)
    if (!product.ok) return err(new KardexProductNotFoundError(productSku))

    return this.repo.findByProductId(product.value.id)
  }
}
