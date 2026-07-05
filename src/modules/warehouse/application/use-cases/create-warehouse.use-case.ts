import { Inject, Injectable } from '@nestjs/common'
import { randomUUID } from 'crypto'
import { DomainError } from '../../../../shared/errors/index.js'
import { err, ok, Result } from '../../../../shared/result/index.js'
import { Warehouse } from '../../domain/entities/warehouse.entity.js'
import { WarehouseNameAlreadyExistsError } from '../../domain/errors/warehouse.errors.js'
import { WAREHOUSE_REPOSITORY, WarehouseRepository } from '../../domain/repositories/warehouse.repository.js'
import { CreateWarehouseDto } from '../dtos/create-warehouse.dto.js'

@Injectable()
export class CreateWarehouseUseCase {
  constructor(
    @Inject(WAREHOUSE_REPOSITORY)
    private readonly repo: WarehouseRepository,
  ) {}

  async execute(dto: CreateWarehouseDto): Promise<Result<Warehouse, DomainError>> {
    const existing = await this.repo.findByName(dto.name)
    if (existing.ok) return err(new WarehouseNameAlreadyExistsError(dto.name))

    const warehouse = Warehouse.create({
      id: randomUUID(),
      name: dto.name,
      location: dto.location,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return this.repo.save(warehouse)
  }
}
