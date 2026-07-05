import {
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common'
import { IsOptional, IsString } from 'class-validator'
import { domainErrorToHttpException } from '../../../../shared/errors/index.js'
import { isErr } from '../../../../shared/result/index.js'
import { CreateWarehouseUseCase } from '../../application/use-cases/create-warehouse.use-case.js'
import { CreateWarehousesUseCase } from '../../application/use-cases/create-warehouses.use-case.js'
import { FindAllWarehousesUseCase } from '../../application/use-cases/find-all-warehouses.use-case.js'
import { FindWarehouseByIdUseCase } from '../../application/use-cases/find-warehouse-by-id.use-case.js'

class CreateWarehouseBody {
  @IsString()
  name: string

  @IsOptional()
  @IsString()
  location?: string
}

class CreateWarehousesBulkBody {
  @IsString({ each: true })
  names: string[]
}

@Controller('warehouses')
export class WarehouseController {
  constructor(
    private readonly createWarehouse: CreateWarehouseUseCase,
    private readonly createWarehouses: CreateWarehousesUseCase,
    private readonly findById: FindWarehouseByIdUseCase,
    private readonly findAll: FindAllWarehousesUseCase,
  ) {}

  @Post()
  async create(@Body() body: CreateWarehouseBody) {
    const result = await this.createWarehouse.execute(body)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Post('bulk')
  async createBulk(@Body() body: CreateWarehousesBulkBody) {
    const dtos = body.names.map((name) => ({ name }))
    const result = await this.createWarehouses.execute(dtos)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Get()
  async getAll() {
    const result = await this.findAll.execute()
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    const result = await this.findById.execute(id)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }
}
