import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common'
import { domainErrorToHttpException } from '../../../../shared/errors/index.js'
import { isErr } from '../../../../shared/result/index.js'
import { CreateKardexEntriesUseCase } from '../../application/use-cases/create-kardex-entries.use-case.js'
import { CreateKardexEntryUseCase } from '../../application/use-cases/create-kardex-entry.use-case.js'
import { FindAllKardexEntriesUseCase } from '../../application/use-cases/find-all-kardex-entries.use-case.js'
import { FindKardexEntriesByProductUseCase } from '../../application/use-cases/find-kardex-entries-by-product.use-case.js'
import { FindKardexEntryByIdUseCase } from '../../application/use-cases/find-kardex-entry-by-id.use-case.js'
import { GetProductStockBalanceUseCase } from '../../application/use-cases/get-product-stock-balance.use-case.js'
import { CreateKardexEntryDto } from '../../application/dtos/create-kardex-entry.dto.js'

@Controller('kardex')
export class KardexController {
  constructor(
    private readonly createKardexEntry: CreateKardexEntryUseCase,
    private readonly createKardexEntries: CreateKardexEntriesUseCase,
    private readonly findAllKardexEntries: FindAllKardexEntriesUseCase,
    private readonly findKardexEntryById: FindKardexEntryByIdUseCase,
    private readonly findKardexEntriesByProduct: FindKardexEntriesByProductUseCase,
    private readonly getProductStockBalance: GetProductStockBalanceUseCase,
  ) {}

  @Post()
  async create(@Body() dto: CreateKardexEntryDto) {
    const result = await this.createKardexEntry.execute(dto)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Post('bulk')
  async createBulk(@Body() dtos: CreateKardexEntryDto[]) {
    const result = await this.createKardexEntries.execute(dtos)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Get()
  async findAll() {
    const result = await this.findAllKardexEntries.execute()
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Get('balance/:productSku')
  async getBalance(@Param('productSku') productSku: string, @Query('warehouseId') warehouseId?: string) {
    const result = await this.getProductStockBalance.execute(productSku, warehouseId)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Get('product/:productSku')
  async findByProduct(@Param('productSku') productSku: string) {
    const result = await this.findKardexEntriesByProduct.execute(productSku)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.findKardexEntryById.execute(id)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }
}
