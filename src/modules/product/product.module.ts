import { Module } from '@nestjs/common'
import { CreateProductUseCase } from './application/use-cases/create-product.use-case.js'
import { CreateProductsUseCase } from './application/use-cases/create-products.use-case.js'
import { FindAllProductsUseCase } from './application/use-cases/find-all-products.use-case.js'
import { FindProductByIdUseCase } from './application/use-cases/find-product-by-id.use-case.js'
import { PRODUCT_REPOSITORY } from './domain/repositories/product.repository.js'
import { ProductController } from './infrastructure/controllers/product.controller.js'
import { PrismaProductRepository } from './infrastructure/repositories/prisma-product.repository.js'

@Module({
  controllers: [ProductController],
  providers: [
    { provide: PRODUCT_REPOSITORY, useClass: PrismaProductRepository },
    CreateProductUseCase,
    CreateProductsUseCase,
    FindAllProductsUseCase,
    FindProductByIdUseCase,
  ],
  exports: [PRODUCT_REPOSITORY],
})
export class ProductModule {}
