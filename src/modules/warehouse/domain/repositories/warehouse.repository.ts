import { DomainError } from '../../../../shared/errors/index.js'
import { Result } from '../../../../shared/result/index.js'
import { Warehouse } from '../entities/warehouse.entity.js'

export abstract class WarehouseRepository {
  abstract findById(id: string): Promise<Result<Warehouse, DomainError>>
  abstract findByName(name: string): Promise<Result<Warehouse, DomainError>>
  abstract findAll(): Promise<Result<Warehouse[], DomainError>>
  abstract save(warehouse: Warehouse): Promise<Result<Warehouse, DomainError>>
  abstract saveMany(warehouses: Warehouse[]): Promise<Result<Warehouse[], DomainError>>
  abstract delete(id: string): Promise<Result<void, DomainError>>
}

export const WAREHOUSE_REPOSITORY = Symbol('WAREHOUSE_REPOSITORY')
