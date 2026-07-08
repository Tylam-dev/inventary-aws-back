import { Module } from '@nestjs/common'
import { ProductModule } from '../product/product.module.js'
import { WarehouseModule } from '../warehouse/warehouse.module.js'
import { CreateKardexEntriesUseCase } from './application/use-cases/create-kardex-entries.use-case.js'
import { CreateKardexEntryUseCase } from './application/use-cases/create-kardex-entry.use-case.js'
import { FindAllKardexEntriesUseCase } from './application/use-cases/find-all-kardex-entries.use-case.js'
import { FindKardexEntriesByProductUseCase } from './application/use-cases/find-kardex-entries-by-product.use-case.js'
import { FindKardexEntryByIdUseCase } from './application/use-cases/find-kardex-entry-by-id.use-case.js'
import { GetProductStockBalanceUseCase } from './application/use-cases/get-product-stock-balance.use-case.js'
import { KARDEX_REPOSITORY } from './domain/repositories/kardex.repository.js'
import { KardexController } from './infrastructure/controllers/kardex.controller.js'
import { PrismaKardexRepository } from './infrastructure/repositories/prisma-kardex.repository.js'

@Module({
  imports: [ProductModule, WarehouseModule],
  controllers: [KardexController],
  providers: [
    { provide: KARDEX_REPOSITORY, useClass: PrismaKardexRepository },
    CreateKardexEntryUseCase,
    CreateKardexEntriesUseCase,
    FindAllKardexEntriesUseCase,
    FindKardexEntryByIdUseCase,
    FindKardexEntriesByProductUseCase,
    GetProductStockBalanceUseCase,
  ],
})
export class KardexModule {}
