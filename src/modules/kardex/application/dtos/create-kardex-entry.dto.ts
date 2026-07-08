import { IsDateString, IsNumber, IsOptional, IsPositive, IsString, MinLength } from 'class-validator'

export class CreateKardexEntryDto {
  @IsString()
  @MinLength(1)
  productSku: string

  @IsString()
  @MinLength(1)
  movementTypeCode: string

  @IsOptional()
  @IsString()
  warehouseId?: string

  @IsOptional()
  @IsString()
  fromWarehouseId?: string

  @IsOptional()
  @IsString()
  toWarehouseId?: string

  @IsNumber()
  @IsPositive()
  quantity: number

  @IsOptional()
  @IsNumber()
  @IsPositive()
  unitCost?: number

  @IsDateString()
  movementDate: string

  @IsOptional()
  @IsString()
  notes?: string
}
