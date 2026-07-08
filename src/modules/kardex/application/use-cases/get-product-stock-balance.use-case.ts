import { Inject, Injectable } from '@nestjs/common'
import { DomainError } from '../../../../shared/errors/index.js'
import { err, ok, Result } from '../../../../shared/result/index.js'
import { PRODUCT_REPOSITORY, ProductRepository } from '../../../product/domain/repositories/product.repository.js'
import { KardexProductNotFoundError } from '../../domain/errors/kardex.errors.js'
import { KARDEX_REPOSITORY, KardexRepository } from '../../domain/repositories/kardex.repository.js'
import { calculateBalance, WarehouseBalance } from '../../domain/services/kardex-balance.calculator.js'

@Injectable()
export class GetProductStockBalanceUseCase {
  constructor(
    @Inject(KARDEX_REPOSITORY) private readonly repo: KardexRepository,
    @Inject(PRODUCT_REPOSITORY) private readonly productRepo: ProductRepository,
  ) {}

  async execute(productSku: string, warehouseId?: string): Promise<Result<WarehouseBalance[], DomainError>> {
    const product = await this.productRepo.findBySku(productSku)
    if (!product.ok) return err(new KardexProductNotFoundError(productSku))

    const entries = await this.repo.findByProductId(product.value.id)
    if (!entries.ok) return entries

    const balances = calculateBalance(entries.value)
    if (!warehouseId) return ok(balances)

    const match = balances.find((b) => b.warehouseId === warehouseId)
    return ok([{ warehouseId, quantity: match?.quantity ?? 0 }])
  }
}
