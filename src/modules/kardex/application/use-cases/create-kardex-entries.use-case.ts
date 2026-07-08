import { Inject, Injectable } from '@nestjs/common'
import { DomainError } from '../../../../shared/errors/index.js'
import { Result } from '../../../../shared/result/index.js'
import { PRODUCT_REPOSITORY, ProductRepository } from '../../../product/domain/repositories/product.repository.js'
import { WAREHOUSE_REPOSITORY, WarehouseRepository } from '../../../warehouse/domain/repositories/warehouse.repository.js'
import { KardexEntry } from '../../domain/entities/kardex-entry.entity.js'
import { KARDEX_REPOSITORY, KardexRepository } from '../../domain/repositories/kardex.repository.js'
import { CreateKardexEntryDto } from '../dtos/create-kardex-entry.dto.js'
import { buildKardexEntry } from './create-kardex-entry.use-case.js'

@Injectable()
export class CreateKardexEntriesUseCase {
  constructor(
    @Inject(KARDEX_REPOSITORY) private readonly repo: KardexRepository,
    @Inject(PRODUCT_REPOSITORY) private readonly productRepo: ProductRepository,
    @Inject(WAREHOUSE_REPOSITORY) private readonly warehouseRepo: WarehouseRepository,
  ) {}

  async execute(dtos: CreateKardexEntryDto[]): Promise<Result<KardexEntry[], DomainError>> {
    const entries: KardexEntry[] = []

    for (const dto of dtos) {
      const built = await buildKardexEntry(dto, this.productRepo, this.warehouseRepo)
      if (!built.ok) return built
      entries.push(built.value)
    }

    return this.repo.saveMany(entries)
  }
}
