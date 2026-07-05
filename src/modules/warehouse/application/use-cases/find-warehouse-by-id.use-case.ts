import { Inject, Injectable } from '@nestjs/common'
import { DomainError } from '../../../../shared/errors/index.js'
import { Result } from '../../../../shared/result/index.js'
import { Warehouse } from '../../domain/entities/warehouse.entity.js'
import { WAREHOUSE_REPOSITORY, WarehouseRepository } from '../../domain/repositories/warehouse.repository.js'

@Injectable()
export class FindWarehouseByIdUseCase {
  constructor(
    @Inject(WAREHOUSE_REPOSITORY)
    private readonly repo: WarehouseRepository,
  ) {}

  async execute(id: string): Promise<Result<Warehouse, DomainError>> {
    return this.repo.findById(id)
  }
}
