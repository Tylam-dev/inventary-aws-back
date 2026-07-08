import {
  BadRequestException,
  ConflictException,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common'
import { DomainError } from './domain.error.js'

export function domainErrorToHttpException(error: DomainError): HttpException {
  switch (error.code) {
    case 'NOT_FOUND':
    case 'WAREHOUSE_NOT_FOUND':
    case 'PRODUCT_NOT_FOUND':
    case 'KARDEX_PRODUCT_NOT_FOUND':
    case 'KARDEX_WAREHOUSE_NOT_FOUND':
      return new NotFoundException(error.message)

    case 'CONFLICT':
    case 'WAREHOUSE_NAME_CONFLICT':
    case 'PRODUCT_SKU_CONFLICT':
      return new ConflictException(error.message)

    case 'KARDEX_INVALID_MOVEMENT_TYPE':
    case 'KARDEX_INVALID_WAREHOUSE_FIELDS':
    case 'KARDEX_MISSING_UNIT_COST':
      return new BadRequestException(error.message)

    case 'VALIDATION_ERROR':
      return new BadRequestException(error.message)

    case 'UNAUTHORIZED':
      return new UnauthorizedException(error.message)

    case 'PARAMETER_NOT_FOUND':
    case 'PRODUCT_NOT_FOUND':
      return new NotFoundException(error.message)

    case 'PRODUCT_SKU_CONFLICT':
      return new ConflictException(error.message)

    case 'PRODUCT_INVALID_MEASURE_UNIT':
      return new BadRequestException(error.message)

    case 'PERSISTENCE_ERROR':
      return new InternalServerErrorException('A database error occurred')

    default:
      return new InternalServerErrorException(error.message)
  }
}
