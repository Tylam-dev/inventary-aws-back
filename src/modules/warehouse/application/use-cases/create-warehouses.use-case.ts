import { Inject, Injectable } from '@nestjs/common'
import { randomUUID } from 'crypto'
import { DomainError } from '../../../../shared/errors/index.js'
import { Result } from '../../../../shared/result/index.js'
import { Warehouse } from '../../domain/entities/warehouse.entity.js'
import { WAREHOUSE_REPOSITORY, WarehouseRepository } from '../../domain/repositories/warehouse.repository.js'
import { CreateWarehouseDto } from '../dtos/create-warehouse.dto.js'

@Injectable()
export class CreateWarehousesUseCase {
  constructor(
    @Inject(WAREHOUSE_REPOSITORY)
    private readonly repo: WarehouseRepository,
  ) {}

  async execute(dtos: CreateWarehouseDto[]): Promise<Result<Warehouse[], DomainError>> {
    const warehouses = dtos.map((dto) =>
      Warehouse.create({
        id: randomUUID(),
        name: dto.name,
        location: dto.location,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    )

    return this.repo.saveMany(warehouses)
  }
}
