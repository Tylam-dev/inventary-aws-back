import { WarehouseModel } from '../../../../../generated/prisma/models/Warehouse.js'
import { Warehouse } from '../../domain/entities/warehouse.entity.js'

export class WarehouseMapper {
  static toDomain(record: WarehouseModel): Warehouse {
    return Warehouse.create({
      id: record.id,
      name: record.name,
      location: record.location ?? undefined,
      isActive: record.isActive,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    })
  }

  static toPrisma(warehouse: Warehouse): Omit<WarehouseModel, 'createdAt' | 'updatedAt'> & { createdAt?: Date; updatedAt?: Date } {
    return {
      id: warehouse.id,
      name: warehouse.name,
      location: warehouse.location ?? null,
      isActive: warehouse.isActive,
      createdAt: warehouse.createdAt,
      updatedAt: warehouse.updatedAt,
    }
  }
}
