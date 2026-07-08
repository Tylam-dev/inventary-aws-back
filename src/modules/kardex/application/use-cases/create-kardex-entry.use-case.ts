import { Inject, Injectable } from '@nestjs/common'
import { randomUUID } from 'crypto'
import { DomainError } from '../../../../shared/errors/index.js'
import { PARAMETERS } from '../../../../shared/parameters/parameters.constants.js'
import { err, ok, Result } from '../../../../shared/result/index.js'
import { PRODUCT_REPOSITORY, ProductRepository } from '../../../product/domain/repositories/product.repository.js'
import { WAREHOUSE_REPOSITORY, WarehouseRepository } from '../../../warehouse/domain/repositories/warehouse.repository.js'
import { KardexEntry } from '../../domain/entities/kardex-entry.entity.js'
import {
  KardexInvalidMovementTypeError,
  KardexInvalidWarehouseFieldsError,
  KardexMissingUnitCostError,
  KardexProductNotFoundError,
  KardexWarehouseNotFoundError,
} from '../../domain/errors/kardex.errors.js'
import { KARDEX_REPOSITORY, KardexRepository } from '../../domain/repositories/kardex.repository.js'
import { CreateKardexEntryDto } from '../dtos/create-kardex-entry.dto.js'

const { PURCHASE, SALE, TRANSFER } = PARAMETERS.KARDEX_MOVEMENT_TYPE.children
const validMovementTypeCodes = new Set<string>(
  Object.values(PARAMETERS.KARDEX_MOVEMENT_TYPE.children).map((c) => c.code),
)

function validateWarehouseFields(dto: CreateKardexEntryDto): DomainError | null {
  if (dto.movementTypeCode === TRANSFER.code) {
    if (!dto.fromWarehouseId || !dto.toWarehouseId) {
      return new KardexInvalidWarehouseFieldsError('TRANSFER requires both fromWarehouseId and toWarehouseId')
    }
    if (dto.fromWarehouseId === dto.toWarehouseId) {
      return new KardexInvalidWarehouseFieldsError('fromWarehouseId and toWarehouseId must differ')
    }
    if (dto.warehouseId) {
      return new KardexInvalidWarehouseFieldsError('TRANSFER must not set warehouseId')
    }
    return null
  }

  if (!dto.warehouseId) {
    return new KardexInvalidWarehouseFieldsError(`${dto.movementTypeCode} requires warehouseId`)
  }
  if (dto.fromWarehouseId || dto.toWarehouseId) {
    return new KardexInvalidWarehouseFieldsError(
      `${dto.movementTypeCode} must not set fromWarehouseId or toWarehouseId`,
    )
  }
  return null
}

export async function buildKardexEntry(
  dto: CreateKardexEntryDto,
  productRepo: ProductRepository,
  warehouseRepo: WarehouseRepository,
): Promise<Result<KardexEntry, DomainError>> {
  if (!validMovementTypeCodes.has(dto.movementTypeCode)) {
    return err(new KardexInvalidMovementTypeError(dto.movementTypeCode))
  }

  const fieldsError = validateWarehouseFields(dto)
  if (fieldsError) return err(fieldsError)

  if (dto.movementTypeCode === PURCHASE.code && dto.unitCost === undefined) {
    return err(new KardexMissingUnitCostError())
  }

  const product = await productRepo.findBySku(dto.productSku)
  if (!product.ok) return err(new KardexProductNotFoundError(dto.productSku))

  for (const warehouseId of [dto.warehouseId, dto.fromWarehouseId, dto.toWarehouseId]) {
    if (!warehouseId) continue
    const warehouse = await warehouseRepo.findById(warehouseId)
    if (!warehouse.ok) return err(new KardexWarehouseNotFoundError(warehouseId))
  }

  return ok(
    KardexEntry.create({
      id: randomUUID(),
      productId: product.value.id,
      movementTypeCode: dto.movementTypeCode,
      warehouseId: dto.warehouseId ?? null,
      fromWarehouseId: dto.fromWarehouseId ?? null,
      toWarehouseId: dto.toWarehouseId ?? null,
      quantity: dto.quantity,
      unitCost: dto.unitCost ?? null,
      movementDate: new Date(dto.movementDate),
      notes: dto.notes ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
  )
}

@Injectable()
export class CreateKardexEntryUseCase {
  constructor(
    @Inject(KARDEX_REPOSITORY) private readonly repo: KardexRepository,
    @Inject(PRODUCT_REPOSITORY) private readonly productRepo: ProductRepository,
    @Inject(WAREHOUSE_REPOSITORY) private readonly warehouseRepo: WarehouseRepository,
  ) {}

  async execute(dto: CreateKardexEntryDto): Promise<Result<KardexEntry, DomainError>> {
    const built = await buildKardexEntry(dto, this.productRepo, this.warehouseRepo)
    if (!built.ok) return built

    return this.repo.save(built.value)
  }
}
