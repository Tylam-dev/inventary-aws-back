import { Body, Controller, Get, Param, Post } from '@nestjs/common'
import { domainErrorToHttpException } from '../../../../shared/errors/index.js'
import { isErr } from '../../../../shared/result/index.js'
import { CreateProductsUseCase } from '../../application/use-cases/create-products.use-case.js'
import { CreateProductUseCase } from '../../application/use-cases/create-product.use-case.js'
import { FindAllProductsUseCase } from '../../application/use-cases/find-all-products.use-case.js'
import { FindProductByIdUseCase } from '../../application/use-cases/find-product-by-id.use-case.js'
import { CreateProductDto } from '../../application/dtos/create-product.dto.js'

@Controller('products')
export class ProductController {
  constructor(
    private readonly createProduct: CreateProductUseCase,
    private readonly createProducts: CreateProductsUseCase,
    private readonly findAllProducts: FindAllProductsUseCase,
    private readonly findProductById: FindProductByIdUseCase,
  ) {}

  @Post()
  async create(@Body() dto: CreateProductDto) {
    const result = await this.createProduct.execute(dto)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Post('bulk')
  async createBulk(@Body() dtos: CreateProductDto[]) {
    const result = await this.createProducts.execute(dtos)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Get()
  async findAll() {
    const result = await this.findAllProducts.execute()
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.findProductById.execute(id)
    if (isErr(result)) throw domainErrorToHttpException(result.error)
    return result.value
  }
}
