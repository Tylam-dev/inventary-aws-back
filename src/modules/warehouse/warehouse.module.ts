import { Module } from '@nestjs/common'
import { CreateWarehouseUseCase } from './application/use-cases/create-warehouse.use-case.js'
import { CreateWarehousesUseCase } from './application/use-cases/create-warehouses.use-case.js'
import { FindAllWarehousesUseCase } from './application/use-cases/find-all-warehouses.use-case.js'
import { FindWarehouseByIdUseCase } from './application/use-cases/find-warehouse-by-id.use-case.js'
import { WAREHOUSE_REPOSITORY } from './domain/repositories/warehouse.repository.js'
import { WarehouseController } from './infrastructure/controllers/warehouse.controller.js'
import { PrismaWarehouseRepository } from './infrastructure/repositories/prisma-warehouse.repository.js'

@Module({
  controllers: [WarehouseController],
  providers: [
    { provide: WAREHOUSE_REPOSITORY, useClass: PrismaWarehouseRepository },
    CreateWarehouseUseCase,
    CreateWarehousesUseCase,
    FindWarehouseByIdUseCase,
    FindAllWarehousesUseCase,
  ],
  exports: [WAREHOUSE_REPOSITORY],
})
export class WarehouseModule {}
