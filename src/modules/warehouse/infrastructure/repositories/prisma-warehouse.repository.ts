import { Injectable } from '@nestjs/common'
import { DomainError, NotFoundError, PersistenceError } from '../../../../shared/errors/index.js'
import { AppLogger } from '../../../../shared/logger/app-logger.service.js'
import { err, ok, Result } from '../../../../shared/result/index.js'
import { PrismaService } from '../../../../prisma/prisma.service.js'
import { Warehouse } from '../../domain/entities/warehouse.entity.js'
import { WarehouseRepository } from '../../domain/repositories/warehouse.repository.js'
import { WarehouseMapper } from '../mappers/warehouse.mapper.js'

@Injectable()
export class PrismaWarehouseRepository extends WarehouseRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: AppLogger,
  ) {
    super()
  }

  async findById(id: string): Promise<Result<Warehouse, DomainError>> {
    try {
      const record = await this.prisma.db.warehouse.findUnique({ where: { id } })
      if (!record) return err(new NotFoundError(`Warehouse with id "${id}" not found`))
      return ok(WarehouseMapper.toDomain(record))
    } catch (e) {
      this.logger.error('Failed to find warehouse by id', (e as Error).stack, PrismaWarehouseRepository.name)
      return err(new PersistenceError('Failed to find warehouse'))
    }
  }

  async findByName(name: string): Promise<Result<Warehouse, DomainError>> {
    try {
      const record = await this.prisma.db.warehouse.findUnique({ where: { name } })
      if (!record) return err(new NotFoundError(`Warehouse named "${name}" not found`))
      return ok(WarehouseMapper.toDomain(record))
    } catch (e) {
      this.logger.error('Failed to find warehouse by name', (e as Error).stack, PrismaWarehouseRepository.name)
      return err(new PersistenceError('Failed to find warehouse'))
    }
  }

  async findAll(): Promise<Result<Warehouse[], DomainError>> {
    try {
      const records = await this.prisma.db.warehouse.findMany()
      return ok(records.map(WarehouseMapper.toDomain))
    } catch (e) {
      this.logger.error('Failed to fetch warehouses', (e as Error).stack, PrismaWarehouseRepository.name)
      return err(new PersistenceError('Failed to fetch warehouses'))
    }
  }

  async save(warehouse: Warehouse): Promise<Result<Warehouse, DomainError>> {
    try {
      const record = await this.prisma.db.warehouse.upsert({
        where: { id: warehouse.id },
        create: WarehouseMapper.toPrisma(warehouse),
        update: WarehouseMapper.toPrisma(warehouse),
      })
      return ok(WarehouseMapper.toDomain(record))
    } catch (e) {
      this.logger.error('Failed to save warehouse', (e as Error).stack, PrismaWarehouseRepository.name)
      return err(new PersistenceError('Failed to save warehouse'))
    }
  }

  async saveMany(warehouses: Warehouse[]): Promise<Result<Warehouse[], DomainError>> {
    try {
      const records = await this.prisma.db.$transaction(
        warehouses.map((w) =>
          this.prisma.db.warehouse.upsert({
            where: { id: w.id },
            create: WarehouseMapper.toPrisma(w),
            update: WarehouseMapper.toPrisma(w),
          }),
        ),
      )
      return ok(records.map(WarehouseMapper.toDomain))
    } catch (e) {
      this.logger.error('Failed to save warehouses in bulk', (e as Error).stack, PrismaWarehouseRepository.name)
      return err(new PersistenceError('Failed to save warehouses'))
    }
  }

  async delete(id: string): Promise<Result<void, DomainError>> {
    try {
      const record = await this.prisma.db.warehouse.findUnique({ where: { id } })
      if (!record) return err(new NotFoundError(`Warehouse with id "${id}" not found`))
      await this.prisma.db.warehouse.delete({ where: { id } })
      return ok(undefined)
    } catch (e) {
      this.logger.error('Failed to delete warehouse', (e as Error).stack, PrismaWarehouseRepository.name)
      return err(new PersistenceError('Failed to delete warehouse'))
    }
  }
}
