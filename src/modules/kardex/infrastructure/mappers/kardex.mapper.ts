import { KardexEntryModel } from '../../../../../generated/prisma/models/KardexEntry.js'
import { KardexEntry } from '../../domain/entities/kardex-entry.entity.js'

export class KardexMapper {
  static toDomain(record: KardexEntryModel): KardexEntry {
    return KardexEntry.create({
      id: record.id,
      productId: record.productId,
      movementTypeCode: record.movementTypeCode,
      warehouseId: record.warehouseId,
      fromWarehouseId: record.fromWarehouseId,
      toWarehouseId: record.toWarehouseId,
      quantity: record.quantity,
      unitCost: record.unitCost,
      movementDate: record.movementDate,
      notes: record.notes,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    })
  }

  static toPrisma(entry: KardexEntry): KardexEntryModel {
    return {
      id: entry.id,
      productId: entry.productId,
      movementTypeCode: entry.movementTypeCode,
      warehouseId: entry.warehouseId,
      fromWarehouseId: entry.fromWarehouseId,
      toWarehouseId: entry.toWarehouseId,
      quantity: entry.quantity,
      unitCost: entry.unitCost,
      movementDate: entry.movementDate,
      notes: entry.notes,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    }
  }
}
